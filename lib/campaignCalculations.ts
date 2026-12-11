import {
  CampaignConfig,
  CampaignResult,
  CommissionResult,
  WeeklyIncentive,
  Product,
} from "./types"

type DailyReport = { date: string; sales: { productId: string; color?: string; quantity: number }[] }

function isInCampaign(date: string, config: CampaignConfig): boolean {
  return date >= config.startDate && date <= config.endDate
}

function getWeekStart(dateStr: string, weekStartDay: number): string {
  const d = new Date(dateStr + "T00:00:00Z")
  const day = d.getUTCDay() // 0=dom .. 6=sáb
  let diff = day - weekStartDay
  if (diff < 0) diff += 7
  d.setUTCDate(d.getUTCDate() - diff)
  return d.toISOString().split("T")[0]
}

function highestTier(rate: number, tiers: { percentage: number; amount: number }[]): { percentage: number; amount: number } | null {
  let best: { percentage: number; amount: number } | null = null
  for (const t of tiers) {
    if (rate >= t.percentage / 100 && (!best || t.percentage > best.percentage)) {
      best = t
    }
  }
  return best
}

export function computeCampaign(
  dailyReports: DailyReport[],
  products: Product[],
  config: CampaignConfig
): CampaignResult {
  const productById = new Map(products.map((p) => [p.id, p]))

  let realMobiles = 0
  let computableVolume = 0
  let premiumCount = 0
  let accessories = 0

  const modelUnits = new Map<string, number>()
  const findX10ByWeek = new Map<string, number>()

  const reports = dailyReports.filter((r) => isInCampaign(r.date, config))

  for (const r of reports) {
    for (const s of r.sales) {
      const p = productById.get(s.productId)
      if (!p) continue
      const qty = s.quantity
      const mult = p.volumeMultiplier ?? 1

      if (p.isSmartphone) {
        realMobiles += qty
        computableVolume += qty * mult
      }
      if (p.isPremium) {
        premiumCount += qty
      }
      if (!p.isSmartphone && !p.isHeadphone) {
        accessories += qty
      }

      if (p.findX10Series) {
        const wk = getWeekStart(r.date, config.weekStartDay)
        findX10ByWeek.set(wk, (findX10ByWeek.get(wk) ?? 0) + qty)
      }

      const modelKey = p.modelKey ?? s.productId
      modelUnits.set(modelKey, (modelUnits.get(modelKey) ?? 0) + qty)
    }
  }
  const volumeMet = computableVolume >= config.volumeTarget
  const premiumKeyT1Met = premiumCount >= config.premiumKeyT1
  const premiumKeyT2Met = premiumCount >= config.premiumKeyT2

  const premiumTierReached =
    premiumCount >= config.premiumKeyT2
      ? 2
      : premiumCount >= config.premiumKeyT1
        ? 1
        : 0

  const rateByModel = new Map(config.commissionRates.map((r) => [r.modelKey, r]))
  const commissionByModel: CommissionResult[] = []
  let commissionTotal = 0

  modelUnits.forEach((units, modelKey) => {
    if (units <= 0) return
    const rate = rateByModel.get(modelKey)
    if (!rate) return
    const product = products.find((p) => (p.modelKey ?? p.id) === modelKey)
    const estT1 = units * rate.t1
    const estT2 = units * rate.t2
    commissionByModel.push({
      modelKey,
      modelName: product?.name ?? modelKey,
      units,
      rateT1: rate.t1,
      rateT2: rate.t2,
      estT1,
      estT2,
    })

    let effectiveRate = 0
    if (volumeMet && premiumTierReached >= 1) {
      effectiveRate = premiumTierReached === 1 ? rate.t1 : rate.t2
    } else if (!volumeMet && premiumTierReached >= 1) {
      effectiveRate = (premiumTierReached === 1 ? rate.t1 : rate.t2) * (config.halfCommissionPercent / 100)
    }
    commissionTotal += units * effectiveRate
  })

  let commissionTier: 0 | 1 | 2 = 0
  let commissionEstimated = false
  let commissionNote: string | null = null

  if (premiumTierReached >= 1) {
    commissionTier = premiumTierReached
    if (!volumeMet) {
      commissionEstimated = true
      commissionNote = `Llave premium T${premiumTierReached} alcanzada pero sin objetivo de volumen (${config.volumeTarget}). Se cobra el ${config.halfCommissionPercent}% estimado por modelo. Base de cálculo pendiente de confirmar.`
    }
  }

  const premiumShare = realMobiles > 0 ? premiumCount / realMobiles : 0
  const attachmentRate = realMobiles > 0 ? accessories / realMobiles : 0

  const premiumShareQualifies = volumeMet && premiumKeyT1Met
  const premiumShareTier = premiumShareQualifies ? highestTier(premiumShare, config.premiumShareTiers) : null

  const attachmentQualifies = volumeMet && premiumShare >= 0.36
  const attachmentTier = attachmentQualifies ? highestTier(attachmentRate, config.attachmentTiers) : null

  const bonusTotal = (premiumShareTier?.amount ?? 0) + (attachmentTier?.amount ?? 0)
  const totalBonusPotential =
    Math.max(...config.premiumShareTiers.map((t) => t.amount), 0) +
    Math.max(...config.attachmentTiers.map((t) => t.amount), 0)

  const weeklyIncentives: WeeklyIncentive[] = []
  const weekStarts = Array.from(findX10ByWeek.keys()).sort()
  let cursor = new Date(config.startDate + "T00:00:00Z")
  const end = new Date(config.endDate + "T00:00:00Z")
  const campaignWeeks: string[] = []
  while (cursor <= end) {
    const wk = getWeekStart(cursor.toISOString().split("T")[0], config.weekStartDay)
    if (!campaignWeeks.includes(wk)) campaignWeeks.push(wk)
    cursor.setUTCDate(cursor.getUTCDate() + 7)
  }
  const allWeeks = Array.from(new Set([...weekStarts, ...campaignWeeks])).sort()
  for (const wk of allWeeks) {
    const units = findX10ByWeek.get(wk) ?? 0
    weeklyIncentives.push({
      weekStart: wk,
      findX10Units: units,
      target: config.weeklyFindX10Target,
      unlocked: units >= config.weeklyFindX10Target,
      amount: null,
    })
  }

  return {
    config,
    realMobiles,
    computableVolume,
    premiumCount,
    accessories,
    volumeTarget: config.volumeTarget,
    premiumKeyT1: config.premiumKeyT1,
    premiumKeyT2: config.premiumKeyT2,
    volumeMet,
    premiumKeyT1Met,
    premiumKeyT2Met,
    commissionTier,
    commissionEstimated,
    commissionByModel,
    commissionTotal,
    commissionNote,
    premiumShare,
    premiumShareRounded: Math.round(premiumShare * 10000) / 100,
    premiumShareTier,
    attachmentRate,
    attachmentRateRounded: Math.round(attachmentRate * 10000) / 100,
    attachmentTier,
    bonusTotal,
    weeklyIncentives,
    missingVolume: Math.max(0, config.volumeTarget - computableVolume),
    missingPremiumT1: Math.max(0, config.premiumKeyT1 - premiumCount),
    missingPremiumT2: Math.max(0, config.premiumKeyT2 - premiumCount),
    totalBonusPotential,
  }
}

export function formatEur(v: number): string {
  return v.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatPct(v: number): string {
  return (v * 100).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + "%"
}



