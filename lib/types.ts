export interface Product {
  id: string
  name: string
  unit: string
  category: string
  colors?: string[]
}

export interface ColorEntry {
  variant: string
  quantity: number
}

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
  quantity: number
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
