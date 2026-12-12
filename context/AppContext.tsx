"use client"

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
  useState,
  type FormEvent,
  ReactNode,
} from "react"
import { createClient, type Session } from "@supabase/supabase-js"
import { DailyReport, CompetitionReport, StockEntry, SaleEntry, CampaignConfig, WorkingDayConfig } from "@/lib/types"
import { products as localProducts, storeName as localStoreName } from "@/lib/mockData"
import { monthlyObjectives } from "@/lib/objectives"
import { campaignConfig } from "@/lib/campaignConfig"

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
  campaignConfig: CampaignConfig
  loading: boolean
}

type SavedState = Pick<AppState, "dailyReports" | "competitionReports" | "currentStock"> & Partial<Pick<AppState, "campaignConfig" | "monthlyObjectives">>

const supabase = createClient("https://mkkcrcfyyqcanazbgcrz.supabase.co", "sb_publishable_G-GPAL6VnPH1-fgTmQjjhQ_G4_vlEWf")

type Action =
  | { type: "INIT_STATE"; payload: SavedState }
  | { type: "SET_REPORT_DATE"; payload: string }
  | { type: "SET_STOCK"; payload: { productId: string; color?: string; quantity: number } }
  | { type: "SET_SALE"; payload: { productId: string; color?: string; quantity: number } }
  | { type: "SET_CURRENT_STOCK"; payload: StockEntry[] }
  | { type: "SAVE_DAILY_REPORT"; payload: DailyReport }
  | { type: "SAVE_STOCK_UPDATE" }
  | { type: "SAVE_COMPETITION_REPORT"; payload: CompetitionReport }
  | { type: "CLEAR_SAVED_MESSAGE" }
  | { type: "LOAD_SALES_FROM_REPORT"; payload: DailyReport }
  | { type: "SET_MONTHLY_TARGET"; payload: number }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string }
  | { type: "RESET_STATE" }
  | { type: "SET_CAMPAIGN_CONFIG"; payload: CampaignConfig }
  | { type: "SET_WORKING_DAY"; payload: { date: string; isWorkingDay: boolean; shiftsRemaining: number } }

const today = new Date().toISOString().split("T")[0]

function buildInitialStock() {
  return localProducts.flatMap((p) => {
    const colors = p.colors?.length ? p.colors : [""]
    return colors.map((c) => ({ productId: p.id, color: c, quantity: 0 }))
  })
}

const initialState: AppState = {
  products: localProducts,
  storeName: localStoreName,
  dailyReports: [],
  competitionReports: [],
  currentStock: buildInitialStock(),
  currentSales: [],
  stockEditMode: false,
  reportDate: today,
  savedMessage: null,
  monthlyObjectives,
  campaignConfig,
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
      const qty = action.payload.quantity
      if (existing >= 0) {
        if (qty === 0) {
          sales.splice(existing, 1)
        } else {
          sales[existing] = { productId: action.payload.productId, color: c, quantity: qty }
        }
      } else if (qty !== 0) {
        sales.push({ productId: action.payload.productId, color: c, quantity: qty })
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

    case "SET_MONTHLY_TARGET":
      return { ...state, monthlyObjectives: { ...state.monthlyObjectives, totalTarget: action.payload } }

    case "SET_ERROR":
      return { ...state, savedMessage: action.payload }

    case "SET_CAMPAIGN_CONFIG":
      return { ...state, campaignConfig: action.payload }

    case "SET_WORKING_DAY": {
      const workingDays = [...state.campaignConfig.workingDays]
      const existing = workingDays.findIndex((wd) => wd.date === action.payload.date)
      const entry: WorkingDayConfig = {
        date: action.payload.date,
        isWorkingDay: action.payload.isWorkingDay,
        shiftsRemaining: action.payload.shiftsRemaining,
      }
      if (existing >= 0) workingDays[existing] = entry
      else workingDays.push(entry)
      return {
        ...state,
        campaignConfig: { ...state.campaignConfig, workingDays },
      }
    }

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
  setMonthlyTarget: (value: number) => Promise<void>
  setCampaignConfig: (config: CampaignConfig) => Promise<void>
  setWorkingDay: (date: string, isWorkingDay: boolean, shiftsRemaining: number) => Promise<void>
  resetAllData: () => Promise<void>
  resetSalesAndStock: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = String(new FormData(event.currentTarget).get("password") ?? "")
    setSending(true)
    setMessage("")
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) setMessage(error.status === 429 ? "Demasiados intentos. Espera unos minutos." : "Comprueba el correo y la contraseña.")
    } catch {
      setMessage("No se pudo conectar. Inténtalo de nuevo.")
    } finally {
      setSending(false)
    }
  }

  async function sendLink() {
    if (!email.trim()) {
      setMessage("Escribe tu correo electrónico.")
      return
    }
    setSending(true)
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: {
      shouldCreateUser: false,
      emailRedirectTo: window.location.origin,
    } })
    setMessage(error ? "No se pudo enviar el enlace. Comprueba el correo y vuelve a intentarlo en unos minutos." : "Revisa tu correo y abre el enlace en este dispositivo.")
    setSending(false)
  }

  if (session === undefined) return <p className="p-6">Comprobando sesión…</p>
  if (!session) return (
    <main className="mx-auto max-w-sm p-6 mt-10">
      <h1 className="text-xl font-semibold">Acceso al panel OPPO</h1>
      <form className="mt-5 space-y-3" onSubmit={signIn}>
        <label className="block" htmlFor="panel-email">Correo electrónico</label>
        <input className="w-full rounded border p-3" id="panel-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <label className="block" htmlFor="panel-password">Contraseña</label>
        <input className="w-full rounded border p-3" id="panel-password" name="password" type="password" autoComplete="current-password" required />
        <button className="w-full rounded bg-slate-900 p-3 text-white" disabled={sending}>Entrar con contraseña</button>
        <button type="button" className="w-full p-3 underline" onClick={sendLink} disabled={sending}>Enviar enlace de acceso</button>
      </form>
      <p className="mt-4 text-sm" role="status">{message}</p>
    </main>
  )
  return <ConnectedPanel key={session.user.id} ownerId={session.user.id}><PasswordSettings />{children}</ConnectedPanel>
}

function PasswordSettings() {
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const password = String(data.get("password") ?? "")
    if (password !== data.get("confirmation")) {
      setMessage("Las contraseñas no coinciden.")
      return
    }
    setSaving(true)
    setMessage("")
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        setMessage("No se pudo guardar la contraseña. Comprueba los requisitos o vuelve a iniciar sesión si tu sesión es antigua.")
        return
      }
      form.reset()
      setMessage("Contraseña guardada. Ya puedes usarla en el móvil.")
    } catch {
      setMessage("No se pudo conectar. Inténtalo de nuevo.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <details className="mx-auto max-w-lg px-4 pt-3 text-sm">
      <summary className="cursor-pointer underline">Configurar contraseña</summary>
      <form className="my-3 space-y-2" onSubmit={savePassword}>
        <label className="block" htmlFor="new-password">Nueva contraseña (mínimo 12 caracteres)</label>
        <input className="w-full rounded border p-2" id="new-password" name="password" type="password" autoComplete="new-password" minLength={12} required />
        <label className="block" htmlFor="confirm-password">Repite la contraseña</label>
        <input className="w-full rounded border p-2" id="confirm-password" name="confirmation" type="password" autoComplete="new-password" minLength={12} required />
        <button className="rounded bg-slate-900 px-4 py-2 text-white" disabled={saving}>Guardar contraseña</button>
      </form>
      <p role="status">{message}</p>
    </details>
  )
}

function ConnectedPanel({ children, ownerId }: { children: ReactNode; ownerId: string }) {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const [loadError, setLoadError] = useState("")
  const [saveError, setSaveError] = useState("")
  const version = useRef<number | null>(null)
  const saving = useRef(false)
  const persisted = useRef<SavedState | null>(null)

  useEffect(() => {
    let mounted = true
    void supabase.from("oppo_panel_state").select("revision,payload").eq("owner_id", ownerId).single().then(({ data, error }) => {
      if (!mounted) return
      if (error || !data) {
        setLoadError("No se pudo abrir la base del panel con esta cuenta.")
        return
      }
      version.current = data.revision
      persisted.current = data.payload as SavedState
      dispatch({ type: "INIT_STATE", payload: persisted.current })
    })
    return () => { mounted = false }
  }, [ownerId])

  const save = useCallback(async (action: Action) => {
    const revision = version.current
    const previous = persisted.current
    if (revision === null || !previous) throw new Error("El panel aún está cargando")
    if (saving.current) {
      setSaveError("Hay otro guardado en curso. Espera y vuelve a intentarlo.")
      throw new Error("Guardado en curso")
    }
    const next = appReducer({ ...state, ...previous, currentStock: state.currentStock }, action)
    const payload: SavedState = {
      dailyReports: next.dailyReports,
      competitionReports: next.competitionReports,
      currentStock: action.type === "SAVE_STOCK_UPDATE" || action.type === "RESET_STATE" ? next.currentStock : previous.currentStock,
      campaignConfig: next.campaignConfig,
      monthlyObjectives: next.monthlyObjectives,
    }
    saving.current = true
    setSaveError("")
    try {
      const { data, error } = await supabase.from("oppo_panel_state").update({ payload, revision: revision + 1 }).eq("owner_id", ownerId).eq("revision", revision).select("revision").maybeSingle()
      if (error) throw new Error("No se pudo guardar en Supabase. Conserva los cambios y vuelve a intentarlo.")
      if (!data) throw new Error("Otro dispositivo actualizó los datos. Antes de recargar, anota los cambios que aún tengas pendientes.")
      version.current = data.revision
      persisted.current = payload
      dispatch(action)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "No se han guardado los cambios.")
      throw error
    } finally {
      saving.current = false
    }
  }, [ownerId, state])

  const saveDailyReport = useCallback(async () => {
    const date = state.reportDate
    const existingIdx = state.dailyReports.findIndex((r) => r.date === date)
    const reportId = existingIdx >= 0 ? state.dailyReports[existingIdx].id : `r${Date.now()}`

    const activeSales = state.currentSales.filter((s) => s.quantity !== 0)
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

    await save({ type: "SAVE_DAILY_REPORT", payload: report })
  }, [state.reportDate, state.currentSales, state.currentStock, state.dailyReports, save])

  const saveStockUpdate = useCallback(async () => {
    await save({ type: "SAVE_STOCK_UPDATE" })
  }, [save])

  const saveCompetitionReport = useCallback(async (report: CompetitionReport) => {
    await save({ type: "SAVE_COMPETITION_REPORT", payload: report })
  }, [save])

  const loadSalesFromReport = useCallback((report: DailyReport) => {
    dispatch({ type: "LOAD_SALES_FROM_REPORT", payload: report })
  }, [])

  const setMonthlyTarget = useCallback(async (value: number) => {
    await save({ type: "SET_MONTHLY_TARGET", payload: value })
  }, [save])

  const setCampaignConfig = useCallback(async (config: CampaignConfig) => {
    await save({ type: "SET_CAMPAIGN_CONFIG", payload: config })
  }, [save])

  const setWorkingDay = useCallback(async (date: string, isWorkingDay: boolean, shiftsRemaining: number) => {
    await save({ type: "SET_WORKING_DAY", payload: { date, isWorkingDay, shiftsRemaining } })
  }, [save])

  const resetSalesAndStock = useCallback(async () => {
    await save({ type: "RESET_STATE" })
  }, [save])

  const resetAllData = useCallback(async () => {
    await save({ type: "RESET_STATE" })
  }, [save])

  if (loadError) return <p className="p-6" role="alert">{loadError}</p>
  if (state.loading) return <p className="p-6">Cargando tus reportes…</p>

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        saveDailyReport,
        saveStockUpdate,
        saveCompetitionReport,
        loadSalesFromReport,
        setMonthlyTarget,
        setCampaignConfig,
        setWorkingDay,
        resetAllData,
        resetSalesAndStock,
      }}
    >
      {saveError && <p className="bg-red-50 p-3 text-sm text-red-800" role="alert">{saveError}</p>}
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error("useApp must be used within AppProvider")
  return context
}
