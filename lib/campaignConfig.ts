import { CampaignConfig, CommissionRate, BonusTier } from "./types"

// Configuración por defecto: campaña MediaMarkt Lorca - Diciembre 2026
// (30/11/2026 al 03/01/2027). Todas las reglas son editables para el mes siguiente.
export const campaignConfig: CampaignConfig = {
  id: "mediamarkt-lorca-diciembre-2026",
  name: "MediaMarkt Lorca - Diciembre 2026",
  storeName: "MediaMarkt Lorca",
  startDate: "2026-11-30",
  endDate: "2027-01-03",
  volumeTarget: 109,
  premiumKeyT1: 39,
  premiumKeyT2: 41,
  premiumShareTiers: [
    { percentage: 36, amount: 200 },
    { percentage: 38, amount: 300 },
    { percentage: 40, amount: 450 },
  ],
  attachmentTiers: [
    { percentage: 60, amount: 150 },
    { percentage: 62, amount: 225 },
    { percentage: 64, amount: 325 },
  ],
  halfCommissionPercent: 50,
  weeklyFindX10Target: 4,
  weekStartDay: 1, // lunes
  commissionRates: [
    { modelKey: "Find X10 Pro Max", t1: 48, t2: 60 },
    { modelKey: "Find X10 12+512 GB", t1: 32, t2: 40 },
    { modelKey: "Find X10 12+256 GB", t1: 16, t2: 20 },
    { modelKey: "Find X9", t1: 16, t2: 20 },
    { modelKey: "Reno 16 8+512 GB", t1: 28, t2: 35 },
    { modelKey: "Reno 16FS", t1: 12, t2: 15 },
    { modelKey: "Reno 16F", t1: 6.5, t2: 8 },
    { modelKey: "Reno 14 12+512 GB", t1: 9.5, t2: 12 },
    { modelKey: "Reno 14 12+256 GB", t1: 6.5, t2: 8 },
    { modelKey: "Reno 15FS", t1: 5, t2: 6 },
    { modelKey: "Reno 14F", t1: 5, t2: 6 },
    { modelKey: "A6 5G", t1: 4, t2: 5 },
  ] as CommissionRate[],
  workingDays: [],
}


