"use client"

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  ReactNode,
} from "react"
import { DailyReport, CompetitionReport, StockEntry, SaleEntry } from "@/lib/types"
import { products as localProducts } from "@/lib/mockData"
import { monthlyObjectives } from "@/lib/objectives"

interface AppState {
  products: typeof localProducts
  storeName: string
  dailyReports: DailyReport[]
  competitionReports: CompetitionReport[]
  currentStock: StockEntry[]
  currentSales: SaleEntry[]
  stockEditMode: boolean
  reportDate: string
  savedMessage: string | null
  monthlyObjectives: typeof monthlyObjectives
  totalStoreSales: number
  loading: boolean
}

type Action =
  | { type: "INIT_STATE"; payload: { dailyReports: DailyReport[]; competitionReports: CompetitionReport[]; currentStock: StockEntry[]; totalStoreSales: number } }
  | { type: "SET_REPORT_DATE"; payload: string }
  | { type: "SET_STOCK"; payload: { productId: string; color?: string; quantity: number } }
  | { type: "SET_SALE"; payload: { productId: string; color?: string; quantity: number } }
  | { type: "SET_CURRENT_STOCK"; payload: StockEntry[] }
  | { type: "SAVE_DAILY_REPORT"; payload: DailyReport }
  | { type: "SAVE_STOCK_UPDATE" }
  | { type: "SAVE_COMPETITION_REPORT"; payload: CompetitionReport }
  | { type: "CLEAR_SAVED_MESSAGE" }
  | { type: "LOAD_SALES_FROM_REPORT"; payload: DailyReport }
  | { type: "SET_TOTAL_STORE_SALES"; payload: number }
  | { type: "SET_MONTHLY_TARGET"; payload: number }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string }
  | { type: "RESET_STATE" }

const today = new Date().toISOString().split("T")[0]

function buildInitialStock() {
  return localProducts.flatMap((p) => {
    const colors = p.colors?.length ? p.colors : [""]
    return colors.map((c) => ({ productId: p.id, color: c, quantity: 0 }))
  })
}

const initialState: AppState = {
  products: localProducts,
  storeName: "Demo Reportes OPPO",
  dailyReports: [],
  competitionReports: [],
  currentStock: buildInitialStock(),
  currentSales: [],
  stockEditMode: false,
  reportDate: today,
  savedMessage: null,
  monthlyObjectives,
  totalStoreSales: 0,
  loading: true,
}

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "INIT_STATE":
      return { ...state, ...action.payload, loading: false }

    case "SET_LOADING":
      return { ...state, loading: action.payload }

    case "SET_REPORT_DATE":
      return { ...state, reportDate: action.payload }

    case "SET_STOCK": {
      const c = action.payload.color ?? ""
      const existing = state.currentStock.findIndex(
        (s) => s.productId === action.payload.productId && (s.color ?? "") === c
      )
      const stock = [...state.currentStock]
      const qty = Math.max(0, action.payload.quantity)
      if (existing >= 0) {
        stock[existing] = { productId: action.payload.productId, color: c, quantity: qty }
      } else {
        stock.push({ productId: action.payload.productId, color: c, quantity: qty })
      }
      return { ...state, currentStock: stock }
    }

    case "SET_CURRENT_STOCK":
      return { ...state, currentStock: action.payload }

    case "SET_SALE": {
      const c = action.payload.color ?? ""
      const existing = state.currentSales.findIndex(
        (s) => s.productId === action.payload.productId && (s.color ?? "") === c
      )
      const sales = [...state.currentSales]
      if (existing >= 0) {
        if (action.payload.quantity <= 0) {
          sales.splice(existing, 1)
        } else {
          sales[existing] = { productId: action.payload.productId, color: c, quantity: action.payload.quantity }
        }
      } else if (action.payload.quantity > 0) {
        sales.push({ productId: action.payload.productId, color: c, quantity: action.payload.quantity })
      }
      return { ...state, currentSales: sales }
    }

    case "SAVE_DAILY_REPORT": {
      const existingIdx = state.dailyReports.findIndex(
        (r) => r.date === action.payload.date
      )
      const dailyReports =
        existingIdx >= 0
          ? state.dailyReports.map((r, i) =>
              i === existingIdx ? action.payload : r
            )
          : [action.payload, ...state.dailyReports]
      return {
        ...state,
        dailyReports,
        currentSales: [],
        savedMessage: "Ventas guardadas",
      }
    }

    case "SAVE_STOCK_UPDATE":
      return { ...state, savedMessage: "Stock actualizado" }

    case "SAVE_COMPETITION_REPORT":
      return {
        ...state,
        competitionReports: [action.payload, ...state.competitionReports],
        savedMessage: "Reporte de competencia guardado",
      }

    case "CLEAR_SAVED_MESSAGE":
      return { ...state, savedMessage: null }

    case "LOAD_SALES_FROM_REPORT":
      return {
        ...state,
        reportDate: action.payload.date,
        currentSales: action.payload.sales,
      }

    case "SET_TOTAL_STORE_SALES":
      return { ...state, totalStoreSales: action.payload }

    case "SET_MONTHLY_TARGET":
      return { ...state, monthlyObjectives: { ...state.monthlyObjectives, totalTarget: action.payload } }

    case "SET_ERROR":
      return { ...state, savedMessage: action.payload }

    case "RESET_STATE":
      return { ...initialState, loading: false }

    default:
      return state
  }
}

interface AppContextType {
  state: AppState
  dispatch: React.Dispatch<Action>
  saveDailyReport: () => Promise<void>
  saveStockUpdate: () => Promise<void>
  saveCompetitionReport: (report: CompetitionReport) => Promise<void>
  loadSalesFromReport: (report: DailyReport) => void
  setTotalStoreSales: (value: number) => Promise<void>
  setMonthlyTarget: (value: number) => Promise<void>
  resetAllData: () => Promise<void>
  resetSalesAndStock: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  useEffect(() => {
    dispatch({ type: "INIT_STATE", payload: { dailyReports: [], competitionReports: [], currentStock: buildInitialStock(), totalStoreSales: 0 } })
  }, [])

  const saveDailyReport = useCallback(async () => {
    const date = state.reportDate
    const existingIdx = state.dailyReports.findIndex((r) => r.date === date)
    const reportId = existingIdx >= 0 ? state.dailyReports[existingIdx].id : `r${Date.now()}`

    const activeSales = state.currentSales.filter((s) => s.quantity > 0)
    const stockForReport = activeSales.map((s) => {
      const c = s.color ?? ""
      return {
        productId: s.productId,
        color: c,
        quantity: state.currentStock.find((st) => st.productId === s.productId && (st.color ?? "") === c)?.quantity ?? 0,
      }
    })

    const report: DailyReport = {
      id: reportId,
      date,
      stock: stockForReport,
      sales: activeSales,
      completed: true,
      createdAt: new Date().toISOString(),
    }

    dispatch({ type: "SAVE_DAILY_REPORT", payload: report })
  }, [state.reportDate, state.currentSales, state.currentStock, state.dailyReports])

  const saveStockUpdate = useCallback(async () => {
    dispatch({ type: "SAVE_STOCK_UPDATE" })
  }, [])

  const saveCompetitionReport = useCallback(async (report: CompetitionReport) => {
    dispatch({ type: "SAVE_COMPETITION_REPORT", payload: report })
  }, [])

  const loadSalesFromReport = useCallback((report: DailyReport) => {
    dispatch({ type: "LOAD_SALES_FROM_REPORT", payload: report })
  }, [])

  const setTotalStoreSales = useCallback(async (value: number) => {
    dispatch({ type: "SET_TOTAL_STORE_SALES", payload: value })
  }, [])

  const setMonthlyTarget = useCallback(async (value: number) => {
    dispatch({ type: "SET_MONTHLY_TARGET", payload: value })
  }, [])

  const resetSalesAndStock = useCallback(async () => {
    dispatch({ type: "RESET_STATE" })
  }, [])

  const resetAllData = useCallback(async () => {
    dispatch({ type: "RESET_STATE" })
  }, [])

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        saveDailyReport,
        saveStockUpdate,
        saveCompetitionReport,
        loadSalesFromReport,
        setTotalStoreSales,
        setMonthlyTarget,
        resetAllData,
        resetSalesAndStock,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error("useApp must be used within AppProvider")
  return context
}
