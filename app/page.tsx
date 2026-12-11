"use client"

import { useRouter, usePathname } from "next/navigation"
import { useApp } from "@/context/AppContext"
import { useMemo, useState } from "react"
import { computeCampaign, formatEur, formatPct } from "@/lib/campaignCalculations"
import { campaignConfig } from "@/lib/campaignConfig"
import { CampaignConfig } from "@/lib/types"

const CAMPAIGN_LABEL = "MediaMarkt Lorca — Diciembre 2026"
const CAMPAIGN_PERIOD = "30/11/2026 – 03/01/2027"

export default function Dashboard() {
  const {
    state,
    dispatch,
    loadSalesFromReport,
    resetAllData,
    resetSalesAndStock,
    setCampaignConfig,
    setWorkingDay,
  } = useApp()
  const router = useRouter()
  const [editDay, setEditDay] = useState<string | null>(null)

  if (state.loading) {
    return (
      <div className="px-4 pt-6 pb-28">
        <div className="flex items-center justify-center h-64">
          <div className="text-sm text-slate-400 animate-pulse">Cargando...</div>
        </div>
      </div>
    )
  }

  const today = new Date().toISOString().split("T")[0]
  const config: CampaignConfig = state.campaignConfig ?? campaignConfig

  // Cálculo de campaña sobre todos los reportes guardados dentro del período
  const result = useMemo(
    () => computeCampaign(state.dailyReports, state.products, config),
    [state.dailyReports, state.products, config]
  )

  const todayReport = state.dailyReports.find((r) => r.date === today)
  const todayPhoneSales = todayReport
    ? todayReport.sales
        .filter((s) => state.products.find((p) => p.id === s.productId)?.isSmartphone)
        .reduce((s, e) => s + e.quantity, 0)
    : 0
  const todayTotalSales = todayReport
    ? todayReport.sales.reduce((s, e) => s + e.quantity, 0)
    : 0

  const commissionT1Projection = result.commissionByModel.reduce((s, m) => s + m.estT1, 0)
  const commissionT2Projection = result.commissionByModel.reduce((s, m) => s + m.estT2, 0)

  const handleEditSales = () => {
    if (todayReport) {
      loadSalesFromReport(todayReport)
    } else {
      dispatch({ type: "SET_REPORT_DATE", payload: today })
    }
    router.push("/report")
  }

  const stockWithData = state.currentStock.filter((s) => s.quantity > 0)
  const totalStock = stockWithData.reduce((s, e) => s + e.quantity, 0)
  return (
    <div className="px-4 pt-6 pb-28">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" />
          <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">
            {state.storeName}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          {CAMPAIGN_LABEL}
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          {CAMPAIGN_PERIOD} · {new Date().toLocaleDateString("es-ES", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Banner de campaña */}
      <div className="bg-gradient-to-br from-brand-600 to-brand-700 rounded-2xl p-5 shadow-lg shadow-brand-200 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-white">Objetivos de la campaña</h2>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">
            Configurable para el mes siguiente
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <p className="text-brand-100 text-xs uppercase tracking-wider">Volumen computable</p>
            <p className="text-2xl font-bold text-white">{result.computableVolume}</p>
            <p className="text-brand-200 text-[10px]">Meta {config.volumeTarget}</p>
          </div>
          <div>
            <p className="text-brand-100 text-xs uppercase tracking-wider">Llave premium T1</p>
            <p className="text-2xl font-bold text-white">{result.premiumCount}</p>
            <p className="text-brand-200 text-[10px]">Meta {config.premiumKeyT1}</p>
          </div>
          <div>
            <p className="text-brand-100 text-xs uppercase tracking-wider">Llave premium T2</p>
            <p className="text-2xl font-bold text-white">{result.premiumCount}</p>
            <p className="text-brand-200 text-[10px]">Meta {config.premiumKeyT2}</p>
          </div>
          <div>
            <p className="text-brand-100 text-xs uppercase tracking-wider">Nivel comisión</p>
            <p className="text-2xl font-bold text-white">
              {result.commissionTier === 0 ? "—" : `T${result.commissionTier}`}
              {result.commissionEstimated ? " (est.)" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button onClick={handleEditSales} className="text-left bg-gradient-to-br from-white to-slate-50 rounded-2xl border border-slate-100 p-4 shadow-card active:scale-[0.98] transition-transform">
          <div className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center mb-3">
            <span className="text-brand-600 text-sm font-bold">$</span>
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ventas hoy</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{todayPhoneSales}</p>
          <p className="text-xs text-slate-400 mt-0.5">
            {todayTotalSales > todayPhoneSales
              ? `+${todayTotalSales - todayPhoneSales} acc.`
              : todayReport ? "Completado" : "Sin registro"}
          </p>
        </button>

        <button onClick={() => router.push("/stock")} className="text-left bg-gradient-to-br from-white to-slate-50 rounded-2xl border border-slate-100 p-4 shadow-card active:scale-[0.98] transition-transform">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
            <span className="text-emerald-600 text-sm font-bold">≡</span>
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Stock actual</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalStock}</p>
          <p className="text-xs text-slate-400 mt-0.5">{stockWithData.length} modelos</p>
        </button>
      </div>
      {/* Métricas principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Móviles reales netos</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">{result.realMobiles}</p>
          <p className="text-xs text-slate-400 mt-1">
            Smartphones vendidos menos devoluciones
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Volumen computable</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">
            {result.computableVolume} <span className="text-lg font-normal text-slate-400">/ {config.volumeTarget}</span>
          </p>
          <div className="relative w-full bg-slate-100 rounded-full h-2 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${result.volumeMet ? "bg-emerald-500" : "bg-brand-500"}`}
              style={{ width: `${Math.min(100, (result.computableVolume / config.volumeTarget) * 100)}%` }}
            />
          </div>
          <p className="text-[10px] mt-1 text-slate-500">
            Faltan {result.missingVolume} ud. computables
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Premium T1</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">
            {result.premiumCount} <span className="text-lg font-normal text-slate-400">/ {config.premiumKeyT1}</span>
          </p>
          <p className="text-[10px] mt-1 text-slate-500">
            {result.premiumKeyT1Met ? "Llave T1 alcanzada ✓" : `Faltan ${result.missingPremiumT1} premium`}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Premium T2</p>
          <p className="text-3xl font-bold text-slate-900 tabular-nums">
            {result.premiumCount} <span className="text-lg font-normal text-slate-400">/ {config.premiumKeyT2}</span>
          </p>
          <p className="text-[10px] mt-1 text-slate-500">
            {result.premiumKeyT2Met ? "Llave T2 alcanzada ✓" : `Faltan ${result.missingPremiumT2} premium`}
          </p>
        </div>
      </div>

      {/* Comisión por modelo */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-amber-100 flex items-center justify-center text-xs text-amber-600 font-bold">$</span>
            Comisión por modelo
          </h2>
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
            result.commissionTier === 0
              ? "bg-slate-100 text-slate-400"
              : result.commissionTier === 1
                ? "bg-brand-100 text-brand-700"
                : "bg-emerald-100 text-emerald-700"
          }`}>
            {result.commissionTier === 0 ? "Sin desbloquear" : `Tier ${result.commissionTier}${result.commissionEstimated ? " (est. 50%)" : ""}`}
          </span>
        </div>

        {result.commissionNote && (
          <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
            <p className="text-xs text-amber-700 font-medium">⚠ {result.commissionNote}</p>
          </div>
        )}

        {!result.volumeMet && (
          <p className="text-xs text-slate-400 mb-3">
            Se requiere el volumen de {config.volumeTarget} unidades computables para activar la comisión por modelo.
          </p>
        )}

        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-slate-400 border-b border-slate-100">
                <th className="text-left font-semibold px-4 pb-2">Modelo</th>
                <th className="text-center font-semibold pb-2 px-2">Ud. netas</th>
                <th className="text-right font-semibold pb-2 px-3">Tarifa T1</th>
                <th className="text-right font-semibold pb-2 px-3">Tarifa T2</th>
                <th className="text-right font-semibold pb-2 px-3">Importe T1</th>
                <th className="text-right font-semibold pb-2 px-3">Importe T2</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {result.commissionByModel.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-400 text-sm">
                    No hay unidades con tarifa asignada todavía.
                  </td>
                </tr>
              )}
              {result.commissionByModel.map((m) => {
                const tierActive = result.commissionTier > 0
                const appliedRate =
                  result.commissionTier === 1
                    ? m.rateT1
                    : result.commissionTier === 2
                      ? m.rateT2
                      : 0
                const appliedEst =
                  result.commissionTier > 0
                    ? m.units * appliedRate * (result.commissionEstimated ? config.halfCommissionPercent / 100 : 1)
                    : 0
                return (
                  <tr key={m.modelKey} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2 px-4 text-slate-700">{m.modelName}</td>
                    <td className="text-center font-bold text-slate-900 tabular-nums py-2 px-2">{m.units}</td>
                    <td className={`text-right tabular-nums py-2 px-3 ${!tierActive ? "opacity-50" : ""}`}>
                      {formatEur(m.rateT1)}/u
                    </td>
                    <td className={`text-right tabular-nums py-2 px-3 ${!tierActive ? "opacity-50" : ""}`}>
                      {formatEur(m.rateT2)}/u
                    </td>
                    <td className={`text-right tabular-nums py-2 px-3 font-semibold ${result.commissionTier === 1 ? "text-brand-600" : "text-slate-600"}`}>
                      {tierActive ? formatEur(appliedEst) : formatEur(m.estT1)}
                    </td>
                    <td className={`text-right tabular-nums py-2 px-3 font-semibold ${result.commissionTier === 2 ? "text-emerald-600" : "text-slate-600"}`}>
                      {tierActive ? formatEur(appliedEst) : formatEur(m.estT2)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="border-t-2 border-slate-200">
              <tr className="font-bold text-slate-900">
                <td className="py-3 px-4 text-sm">Total estimado</td>
                <td className="text-center tabular-nums py-3 px-2 text-slate-500">—</td>
                <td className="text-right tabular-nums py-3 px-3 text-slate-500">—</td>
                <td className="text-right tabular-nums py-3 px-3 text-slate-500">—</td>
                <td className={`text-right tabular-nums py-3 px-3 ${result.commissionTier === 1 ? "text-brand-600" : "text-slate-400"}`}>
                  {formatEur(commissionT1Projection)}
                </td>
                <td className={`text-right tabular-nums py-3 px-3 ${result.commissionTier === 2 ? "text-emerald-600" : "text-slate-400"}`}>
                  {formatEur(commissionT2Projection)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-brand-50 border border-brand-100">
            <p className="text-[10px] font-semibold text-brand-600 uppercase mb-1">Si se desbloquea T1</p>
            <p className="text-xl font-bold text-brand-700 tabular-nums">{formatEur(commissionT1Projection)}</p>
            <p className="text-[10px] text-brand-500 mt-1">
              Importe que aportarían las ventas actuales al alcanzar la llave T1 ({config.premiumKeyT1} premium) y el volumen.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
            <p className="text-[10px] font-semibold text-emerald-600 uppercase mb-1">Si se desbloquea T2</p>
            <p className="text-xl font-bold text-emerald-700 tabular-nums">{formatEur(commissionT2Projection)}</p>
            <p className="text-[10px] text-emerald-500 mt-1">
              Importe que aportarían las ventas actuales al alcanzar la llave T2 ({config.premiumKeyT2} premium) y el volumen.
            </p>
          </div>
        </div>
        <p className="mt-3 text-[10px] text-slate-400">
          Comisión estimada actual (según objetivos alcanzados):{" "}
          <span className="font-semibold text-slate-800">{formatEur(result.commissionTotal)}</span>{result.commissionEstimated ? " (50% estimado)" : ""}.
        </p>
      </div>
      {/* Bonos mensuales */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card mb-6">
        <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <span className="w-5 h-5 rounded-md bg-purple-100 flex items-center justify-center text-xs text-purple-600 font-bold">B</span>
          Bonos mensuales (máx. {formatEur(result.totalBonusPotential)})
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-xl border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Premium share</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatPct(result.premiumShare)}
              <span className="text-lg font-normal text-slate-400 ml-1">({result.premiumCount} / {result.realMobiles})</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Requiere volumen {config.volumeTarget} + llave T1.{" "}
              {result.premiumShareTier
                ? `Tramo ${result.premiumShareTier.percentage}% → ${formatEur(result.premiumShareTier.amount)}`
                : "Sin tramo alcanzado"}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Attachment rate</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatPct(result.attachmentRate)}
              <span className="text-lg font-normal text-slate-400 ml-1">({result.accessories} / {result.realMobiles})</span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Requiere volumen y ≥ 36% premium share.{" "}
              {result.attachmentTier
                ? `Tramo ${result.attachmentTier.percentage}% → ${formatEur(result.attachmentTier.amount)}`
                : "Sin tramo alcanzado"}
            </p>
          </div>
        </div>
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
          <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Total bonos</p>
          <p className="text-xl font-bold text-slate-800 tabular-nums">{formatEur(result.bonusTotal)}</p>
          <p className="text-[10px] text-slate-500 mt-1">
            Se aplica solo el tramo más alto de cada bono. Ambos bonos se pueden sumar.
          </p>
        </div>
      </div>

      {/* Incentivo semanal Find X10 */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-indigo-100 flex items-center justify-center text-xs text-indigo-600 font-bold">F</span>
            Incentivo semanal Find X10
          </h2>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-400">
            Inicio de semana: lunes (configurable)
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-3">
          Al vender 4 Find X10 Series en una misma semana, el correo indica que se cobran aunque no se alcance el objetivo mensual.
          Importe y liquidación pendientes de confirmar (no se suman para evitar duplicar).
        </p>
        <div className="space-y-2">
          {result.weeklyIncentives.map((w) => {
            const pct = Math.min(100, (w.findX10Units / w.target) * 100)
            return (
              <div key={w.weekStart} className="flex items-center justify-between py-2 px-3 rounded-xl border border-slate-200 bg-slate-50">
                <div>
                  <p className="text-xs font-semibold text-slate-700">{w.weekStart}</p>
                  <p className="text-[10px] text-slate-500">{w.findX10Units} / {w.target} Find X10</p>
                </div>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className={`h-full rounded-full transition-all ${w.unlocked ? "bg-indigo-500" : "bg-brand-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    w.unlocked ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {w.unlocked ? "Desbloqueado" : `Faltan ${Math.max(0, w.target - w.findX10Units)}`}
                </span>
              </div>
            )
          })}
          {result.weeklyIncentives.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">Sin ventas Find X10 registradas.</p>
          )}
        </div>
        <p className="mt-3 text-[10px] text-slate-400">
          <span className="font-semibold text-indigo-600">Importe pendiente de confirmar.</span> Se muestra desbloqueado, pero no se suma al total mensual.
        </p>
      </div>
      {/* Ritmo de ventas y turnos restantes */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center text-xs text-slate-600 font-bold">🗓</span>
            Turnos restantes hasta el cierre
          </h2>
          <p className="text-[10px] text-slate-400">Edita turnos; marca domingos/festivos</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm divide-y divide-slate-50">
            <thead>
              <tr className="text-xs text-slate-400 border-b border-slate-100">
                <th className="text-left font-semibold px-4 pb-2">Fecha</th>
                <th className="text-center font-semibold pb-2 px-2">Día</th>
                <th className="text-center font-semibold pb-2 px-3">Turnos restantes</th>
                <th className="text-center font-semibold pb-2 px-3">No laborable</th>
              </tr>
            </thead>
            <tbody>
              {generateWorkDays(config, today).map((d) => {
                const cfg = config.workingDays.find((wd) => wd.date === d.date)
                const isHoliday = cfg?.isWorkingDay === false
                const shifts = cfg?.shiftsRemaining ?? (d.isWeekend ? 0 : 1)
                return (
                  <tr key={d.date} className={`hover:bg-slate-50 transition-colors ${isHoliday ? "opacity-60" : ""}`}>
                    <td className="px-4 py-2 text-slate-700">{d.date}</td>
                    <td className="text-center px-2 py-2 text-slate-500">{d.label}</td>
                    <td className="text-center px-2 py-2">
                      <input
                        type="number"
                        min="0"
                        value={shifts}
                        onChange={(e) => {
                          const v = Math.max(0, parseInt(e.target.value) || 0)
                          setWorkingDay(d.date, !isHoliday, v)
                        }}
                        className="w-12 text-center font-bold text-slate-800 bg-white border border-slate-200 rounded-lg py-1 text-xs focus:ring-2 focus:ring-brand-500/40"
                      />
                    </td>
                    <td className="text-center px-2 py-2">
                      <button
                        onClick={() => setWorkingDay(d.date, !isHoliday, isHoliday ? (cfg?.shiftsRemaining ?? 1) : 0)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          isHoliday
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-red-50 hover:text-red-600"
                        }`}
                      >
                        {isHoliday ? "Sí" : "No"}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 space-y-2">
        <button
          onClick={async () => {
            if (confirm("¿Borrar todas las ventas y stock? Esta acción no se puede deshacer.")) {
              await resetSalesAndStock()
              window.location.reload()
            }
          }}
          className="w-full bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-600 font-medium py-3 px-6 rounded-2xl border border-red-200 transition-all duration-200 text-sm"
        >
          Eliminar ventas y stock
        </button>

        <details className="group">
          <summary className="text-xs text-slate-300 hover:text-red-400 transition-colors cursor-pointer list-none text-center select-none">
            <span className="group-open:hidden">···</span>
            <span className="hidden group-open:inline text-red-400">Reiniciar todos los datos</span>
          </summary>
          <div className="mt-3 text-center">
            <p className="text-xs text-slate-400 mb-2">Esta acción borra todas las ventas, stock, reportes de competencia y configuración.</p>
            <button
              onClick={async () => {
                await resetAllData()
                window.location.reload()
              }}
              className="bg-red-500 hover:bg-red-600 active:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              Sí, borrar todo
            </button>
          </div>
        </details>
      </div>

      <div className="mt-6 text-[10px] text-slate-400 text-center">
        Reglas pendientes de confirmar: tarifa semanal Find X10 y forma de liquidación junto con la mensual; base de cálculo de la comisión al 50% cuando hay llave pero no volumen.
      </div>
    </div>
  )
}

function generateWorkDays(config: CampaignConfig, today: string) {
  const days: { date: string; label: string; isWeekend: boolean }[] = []
  let d = new Date(today + "T00:00:00Z")
  const end = new Date(config.endDate + "T00:00:00Z")
  const opts: Intl.DateTimeFormatOptions = { weekday: "short" }
  while (d <= end) {
    const dateStr = d.toISOString().split("T")[0]
    const day = d.getUTCDay()
    days.push({
      date: dateStr,
      label: d.toLocaleDateString("es-ES", opts),
      isWeekend: day === 0 || day === 6,
    })
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return days
}
