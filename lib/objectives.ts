import { MonthlyObjectives } from "./types"

export const monthlyObjectives: MonthlyObjectives = {
  totalTarget: 130,
  commissionTargets: [
    { productId: "p1", targetUnits: 5, commission75: 50, commission100: 80, isPriority: false },
    { productId: "p2", targetUnits: 8, commission75: 30, commission100: 40, isPriority: false },
    { productId: "p3", targetUnits: 10, commission75: 30, commission100: 40, isPriority: false },
    { productId: "p4", targetUnits: 6, commission75: 25, commission100: 35, isPriority: false },
    { productId: "p5", targetUnits: 12, commission75: 18, commission100: 25, isPriority: false },
    { productId: "p6", targetUnits: 10, commission75: 10, commission100: 15, isPriority: false },
    { productId: "p7", targetUnits: 8, commission75: 10, commission100: 15, isPriority: false },
    { productId: "p8", targetUnits: 10, commission75: 6, commission100: 10, isPriority: false },
    { productId: "p9", targetUnits: 15, commission75: 8, commission100: 12, isPriority: false },
    { productId: "p10", targetUnits: 12, commission75: 0, commission100: 0, isPriority: false },
    { productId: "p11", targetUnits: 10, commission75: 4, commission100: 8, isPriority: false },
    { productId: "p12", targetUnits: 15, commission75: 3.5, commission100: 6, isPriority: false },
    { productId: "p13", targetUnits: 15, commission75: 3, commission100: 5, isPriority: false },
    { productId: "p14", targetUnits: 10, commission75: 0, commission100: 0, isPriority: false },
    { productId: "p15", targetUnits: 10, commission75: 0, commission100: 0, isPriority: false },
    { productId: "p16", targetUnits: 10, commission75: 0, commission100: 0, isPriority: false },
    { productId: "p29", targetUnits: 10, commission75: 0, commission100: 0, isPriority: false },
    { productId: "p28", targetUnits: 5, commission75: 7, commission100: 7, isPriority: false },
    { productId: "p26", targetUnits: 5, commission75: 5, commission100: 5, isPriority: false },
    { productId: "p27", targetUnits: 5, commission75: 1, commission100: 1, isPriority: false },
  ],
  premiumShareLevels: [
    { percentage: 36, bonus: 100 },
    { percentage: 38, bonus: 200 },
    { percentage: 40, bonus: 300 },
  ],
  attachmentLevels: [
    { level: 1, percentage: 60, bonus: 100 },
    { level: 2, percentage: 62, bonus: 175 },
    { level: 3, percentage: 64, bonus: 250 },
  ],
  premiumProductIds: ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", "p11"],
}
