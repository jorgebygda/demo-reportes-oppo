export interface Product {
  id: string
  name: string
  unit: string
  category: string
  colors?: string[]
  // --- Atributos de campaña (configurables por mes) ---
  isPremium?: boolean          // Reno o Find: cuenta para la llave premium
  isSmartphone?: boolean       // Es smartphone: cuenta para móviles reales y volumen
  volumeMultiplier?: number    // Multiplicador de unidades computables (1, 2, 3). Solo afecta al volumen.
  commissionT1?: number        // Tarifa T1 por unidad (euros)
  commissionT2?: number        // Tarifa T2 por unidad (euros)
  isHeadphone?: boolean        // Auricular: queda fuera del recuento de accesorios
  findX10Series?: boolean      // Pertenece a la serie Find X10 (incentivo semanal)
  modelKey?: string            // Clave de modelo para agrupar variantes (ej. "A6 5G" vs "A6 4G")
}

export interface ColorEntry {
  variant: string
  quantity: number
}

// Mantenido por compatibilidad con el historial de reportes antiguos
export interface CommissionTarget {
  productId: string
  targetUnits: number
  commission75: number
  commission100: number
  isPriority: boolean
}

export interface PremiumShareLevel {
  tier: number
  units: number
}

export interface MonthlyObjectives {
  totalTarget: number
  commissionTargets: CommissionTarget[]
  premiumShareLevels: PremiumShareLevel[]
  premiumProductIds: string[]
}

export interface StockEntry {
  productId: string
  color?: string
  quantity: number
}

export interface SaleEntry {
  productId: string
  color?: string
  quantity: number // positivo = venta, negativo = devolución
}

// ============================================================================
// Configuración de campaña (MediaMarkt Lorca) - reglas configurables por mes
// ============================================================================

export interface CommissionRate {
  modelKey: string
  t1: number
  t2: number
}

export interface BonusTier {
  percentage: number
  amount: number
}

export interface WorkingDayConfig {
  date: string // YYYY-MM-DD
  isWorkingDay: boolean
  shiftsRemaining: number // turnos restantes hasta el cierre (editable)
}

export interface CampaignConfig {
  id: string
  name: string
  storeName: string
  startDate: string // YYYY-MM-DD inclusive
  endDate: string // YYYY-MM-DD inclusive
  volumeTarget: number // unidades computables objetivo
  premiumKeyT1: number // móviles premium reales para llave T1
  premiumKeyT2: number // móviles premium reales para llave T2
  premiumShareTiers: BonusTier[] // tramos de premium share
  attachmentTiers: BonusTier[] // tramos de attachment rate
  halfCommissionPercent: number // % de comisión estimada si hay llave pero no volumen (ej. 50)
  weeklyFindX10Target: number // unidades Find X10 por semana para desbloquear incentivo
  weekStartDay: number // 0=domingo ... 6=sábado, 1=lunes
  commissionRates: CommissionRate[] // tarifas por modelo (T1/T2)
  workingDays: WorkingDayConfig[] // turnos, domingos y festivos marcables manualmente
}

export interface CommissionResult {
  modelKey: string
  modelName: string
  units: number // unidades netas vendidas (ventas - devoluciones)
  rateT1: number
  rateT2: number
  estT1: number // importe si se paga a T1
  estT2: number // importe si se paga a T2
}

export interface WeeklyIncentive {
  weekStart: string // YYYY-MM-DD (inicio de semana según weekStartDay)
  findX10Units: number
  target: number
  unlocked: boolean
  amount: number | null // pendiente de confirmar (no se suma para evitar duplicar)
}

export interface CampaignResult {
  config: CampaignConfig
  // contadores
  realMobiles: number // móviles reales netos (smartphones - devoluciones)
  computableVolume: number // unidades computables (con multiplicadores)
  premiumCount: number // móviles premium reales (Reno + Find)
  accessories: number // accesorios (no smartphones, sin auriculares pack A6)
  // objetivos
  volumeTarget: number
  premiumKeyT1: number
  premiumKeyT2: number
  volumeMet: boolean
  premiumKeyT1Met: boolean
  premiumKeyT2Met: boolean
  // comisión por modelo
  commissionTier: 0 | 1 | 2 // 0 = sin desbloquear, 1 = T1, 2 = T2
  commissionEstimated: boolean // true = 50% estimada (llave sin volumen)
  commissionByModel: CommissionResult[]
  commissionTotal: number
  commissionNote: string | null
  // bonos mensuales
  premiumShare: number // fracción exacta (premium / reales)
  premiumShareRounded: number // % redondeado para mostrar
  premiumShareTier: BonusTier | null
  attachmentRate: number // fracción exacta (accesorios / reales)
  attachmentRateRounded: number // % redondeado para mostrar
  attachmentTier: BonusTier | null
  bonusTotal: number
  // incentivo semanal
  weeklyIncentives: WeeklyIncentive[]
  // faltantes
  missingVolume: number
  missingPremiumT1: number
  missingPremiumT2: number
  totalBonusPotential: number
}

export interface DailyReport {
  id: string
  date: string
  stock: StockEntry[]
  sales: SaleEntry[]
  completed: boolean
  createdAt: string
}

export interface CompetitionReport {
  id: string
  date: string
  competitorName: string
  promoters: number
  hours: number
  observations: string
  photoUrl?: string
}

export const COMPETITOR_BRANDS = [
  "Xiaomi",
  "Samsung",
  "Honor",
  "Motorola",
  "Realme",
  "Vivo",
  "Apple",
] as const

export type TabRoute = "/" | "/report" | "/competition" | "/history"
