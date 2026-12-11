import { Product, DailyReport, CompetitionReport } from "./types"

export const storeName = "MediaMarkt Lorca"

export const products: Product[] = [
  // --- Find / Reno (Premium, smartphones) ---
  { id: "p1", name: "Find X9 Ultra 5G", unit: "unidad", category: "Premium", colors: ["Negro", "Gris"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 16, commissionT2: 20, modelKey: "Find X9" },
  { id: "p2", name: "Find X9 Pro 5G", unit: "unidad", category: "Premium", colors: ["Blanco", "Titanio"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 16, commissionT2: 20, modelKey: "Find X9" },
  { id: "p3", name: "Find X9 5G", unit: "unidad", category: "Premium", colors: ["Negro", "Gris"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 16, commissionT2: 20, modelKey: "Find X9" },
  { id: "p4", name: "Reno 16", unit: "unidad", category: "Premium", colors: ["Morado", "Blanco"], isPremium: true, isSmartphone: true, volumeMultiplier: 3, commissionT1: 28, commissionT2: 35, modelKey: "Reno 16 8+512 GB" },
  { id: "p5", name: "Reno 16FS", unit: "unidad", category: "Premium", colors: ["Morado", "Blanco"], isPremium: true, isSmartphone: true, volumeMultiplier: 2, commissionT1: 12, commissionT2: 15, modelKey: "Reno 16FS" },
  { id: "p6", name: "Reno 16F", unit: "unidad", category: "Premium", colors: ["Morado", "Blanco"], isPremium: true, isSmartphone: true, volumeMultiplier: 2, commissionT1: 6.5, commissionT2: 8, modelKey: "Reno 16F" },
  { id: "p7", name: "RENO 14 512", unit: "unidad", category: "Premium", colors: ["Blanco", "Verde"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 9.5, commissionT2: 12, modelKey: "Reno 14 12+512 GB" },
  { id: "p8", name: "RENO 14 256", unit: "unidad", category: "Premium", colors: ["Blanco", "Verde"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 6.5, commissionT2: 8, modelKey: "Reno 14 12+256 GB" },
  { id: "p9", name: "Reno 15 FS", unit: "unidad", category: "Premium", colors: ["Azul"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 5, commissionT2: 6, modelKey: "Reno 15FS" },
  { id: "p10", name: "RENO 14 FS", unit: "unidad", category: "Premium", colors: ["Morado", "Blanco"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 5, commissionT2: 6, modelKey: "Reno 14F" },
  { id: "p11", name: "RENO 14 F 256", unit: "unidad", category: "Premium", colors: ["Verde", "Azul"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 5, commissionT2: 6, modelKey: "Reno 14F" },

  // --- Serie A (smartphones, no premium) ---
  { id: "p12", name: "A6 PRO", unit: "unidad", category: "Serie A", colors: ["Plata", "Azul"], isPremium: false, isSmartphone: true, volumeMultiplier: 1, modelKey: "A6 PRO" },
  { id: "p13", name: "A6 5G", unit: "unidad", category: "Serie A", colors: ["Dorado", "Azul"], isPremium: false, isSmartphone: true, volumeMultiplier: 1, commissionT1: 4, commissionT2: 5, modelKey: "A6 5G" },
  { id: "p14", name: "A6 4G", unit: "unidad", category: "Serie A", colors: ["Azul", "Dorado"], isPremium: false, isSmartphone: true, volumeMultiplier: 1, modelKey: "A6 4G" },
  { id: "p15", name: "A 6K", unit: "unidad", category: "Serie A", colors: ["Azul", "Morado"], isPremium: false, isSmartphone: true, volumeMultiplier: 1, modelKey: "A 6K" },
  { id: "p16", name: "A5X 4+128", unit: "unidad", category: "Serie A", colors: ["Azul claro", "Morado"], isPremium: false, isSmartphone: true, volumeMultiplier: 1, modelKey: "A5X 4+128" },
  { id: "p29", name: "A6x", unit: "unidad", category: "Serie A", colors: ["Azul claro", "Morado"], isPremium: false, isSmartphone: true, volumeMultiplier: 1, modelKey: "A6x" },

  // --- Find X10 Series (nuevos, premium, incentivo semanal) ---
  { id: "p30", name: "Find X10 Pro Max", unit: "unidad", category: "Premium", colors: ["Negro", "Gris"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 48, commissionT2: 60, modelKey: "Find X10 Pro Max", findX10Series: true },
  { id: "p31", name: "Find X10 12+512 GB", unit: "unidad", category: "Premium", colors: ["Negro", "Plata"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 32, commissionT2: 40, modelKey: "Find X10 12+512 GB", findX10Series: true },
  { id: "p32", name: "Find X10 12+256 GB", unit: "unidad", category: "Premium", colors: ["Negro", "Plata"], isPremium: true, isSmartphone: true, volumeMultiplier: 1, commissionT1: 16, commissionT2: 20, modelKey: "Find X10 12+256 GB", findX10Series: true },

  // --- Accesorios e IoT (no smartphones) ---
  { id: "p17", name: "Cargador 45W", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, volumeMultiplier: 1 },
  { id: "p18", name: "Cargador 80W", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, volumeMultiplier: 1 },
  { id: "p19", name: "Enco Buds 3 Pro", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, isHeadphone: true, volumeMultiplier: 1 },
  { id: "p20", name: "Enco Air 4 Pro", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, isHeadphone: true, volumeMultiplier: 1 },
  { id: "p21", name: "Enco Air 5 Pro", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, isHeadphone: true, volumeMultiplier: 1 },
  { id: "p22", name: "Enco X3s", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, isHeadphone: true, volumeMultiplier: 1 },
  { id: "p23", name: "Enco Clip 2", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, isHeadphone: true, volumeMultiplier: 1 },
  { id: "p24", name: "OPPO Watch X", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, volumeMultiplier: 1 },
  { id: "p25", name: "Watch X2", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, volumeMultiplier: 1 },
  { id: "p26", name: "X2 Mini", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, volumeMultiplier: 1 },
  { id: "p27", name: "OPPO Watch S", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, volumeMultiplier: 1 },
  { id: "p28", name: "OPPO Watch X3", unit: "unidad", category: "IoT", isPremium: false, isSmartphone: false, volumeMultiplier: 1 },
]

export const mockDailyReports: DailyReport[] = [
  {
    id: "r1",
    date: "2026-06-12",
    stock: [
      { productId: "p1", quantity: 5 },
      { productId: "p2", quantity: 3 },
      { productId: "p4", quantity: 8 },
      { productId: "p12", quantity: 10 },
    ],
    sales: [
      { productId: "p1", quantity: 1 },
      { productId: "p4", quantity: 2 },
    ],
    completed: true,
    createdAt: "2026-06-12T10:30:00Z",
  },
  {
    id: "r2",
    date: "2026-06-13",
    stock: [
      { productId: "p1", quantity: 4 },
      { productId: "p9", quantity: 6 },
      { productId: "p13", quantity: 7 },
    ],
    sales: [
      { productId: "p9", quantity: 1 },
      { productId: "p13", quantity: 2 },
    ],
    completed: true,
    createdAt: "2026-06-13T09:15:00Z",
  },
  {
    id: "r3",
    date: "2026-06-14",
    stock: [],
    sales: [],
    completed: false,
    createdAt: "2026-06-14T08:00:00Z",
  },
]

export const mockCompetitionReports: CompetitionReport[] = [
  {
    id: "c1",
    date: "2026-06-10",
    competitorName: "Samsung",
    promoters: 3,
    hours: 8,
    observations: "Modelo base, 256GB",
  },
  {
    id: "c2",
    date: "2026-06-08",
    competitorName: "Xiaomi",
    promoters: 2,
    hours: 6,
    observations: "Competencia directa gama media",
  },
]


