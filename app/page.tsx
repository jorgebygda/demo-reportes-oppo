"use client"

import { useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"

function getProductSales(state: ReturnType<typeof useApp>["state"]) {
  const currentMonth = new Date().toISOString().slice(0, 7)
  const monthly = state.dailyReports
    .filter((r) => r.date.startsWith(currentMonth))
  return state.products.map((p) => {
    const total = monthly.reduce(
      (sum, r) => sum + (r.sales.find((s) => s.productId === p.id)?.quantity ?? 0),
      0
    )
    return { product: p, total }
  })
}

export default function Dashboard() {
  const { state, dispatch, setMonthlyTarget, loadSalesFromReport, resetAllData, resetSalesAndStock } = useApp()
  const router = useRouter()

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
  const todayReport = state.dailyReports.find((r) => r.date === today)
  const todayPhoneSales = todayReport
    ? todayReport.sales
        .filter((s) => state.products.find((p) => p.id === s.productId)?.category !== "IoT")
        .reduce((s, e) => s + e.quantity, 0)
    : 0
  const todayTotalSales = todayReport
    ? todayReport.sales.reduce((s, e) => s + e.quantity, 0)
    : 0

  const currentMonth = today.slice(0, 7)
  const allMonthlySales = state.dailyReports
    .filter((r) => r.date.startsWith(currentMonth))
  const monthlySales = allMonthlySales
    .reduce((sum, r) => sum + r.sales
      .filter((s) => state.products.find((p) => p.id === s.productId)?.category !== "IoT")
      .reduce((s, e) => s + e.quantity, 0), 0)

  const productSales = getProductSales(state)

  const totalTarget = state.monthlyObjectives.totalTarget
  const mmPercent = totalTarget > 0 ? Math.round((monthlySales / totalTarget) * 100) : 0

  const premiumProductIds = state.monthlyObjectives.premiumProductIds
  const premiumSales = allMonthlySales
    .reduce((sum, r) => sum + r.sales
      .filter((s) => premiumProductIds.includes(s.productId))
      .reduce((s, e) => s + e.quantity, 0), 0)

  const premiumT1Units = state.monthlyObjectives.premiumShareLevels.find((l) => l.tier === 1)?.units ?? 31
  const premiumT2Units = state.monthlyObjectives.premiumShareLevels.find((l) => l.tier === 2)?.units ?? 32
  const phoneObjectiveMet = monthlySales >= totalTarget
  const premiumObjectiveMet = premiumSales >= premiumT1Units
  const commissionEnabled = phoneObjectiveMet && premiumObjectiveMet
  const currentTier = premiumSales >= premiumT2Units ? 2 : premiumSales >= premiumT1Units ? 1 : null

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

  const stockByCategory = state.products
    .filter((p) => stockWithData.some((s) => s.productId === p.id))
    .map((p) => ({
      ...p,
      items: stockWithData.filter((s) => s.productId === p.id),
    }))
    .reduce((acc, p) => {
      if (!acc[p.category]) acc[p.category] = []
      acc[p.category].push(p)
      return acc
    }, {} as Record<string, { name: string; colors?: string[]; items: { color?: string; quantity: number }[] }[]>)

  const hasStock = Object.keys(stockByCategory).length > 0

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
          Demo Reportes OPPO
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          {new Date().toLocaleDateString("es-ES", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <button onClick={handleEditSales} className="text-left bg-gradient-to-br from-white to-slate-50 rounded-2xl border border-slate-100 p-4 shadow-card active:scale-[0.98] transition-transform">
          <div className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center mb-3">
            <span className="text-brand-600 text-sm font-bold">$</span>
          </div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Ventas hoy
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {todayPhoneSales}
          </p>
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
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Stock actual
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {totalStock}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {stockWithData.length} modelos
          </p>
        </button>
      </div>

      <div className="space-y-4 mb-6">

        <div className="bg-gradient-to-br from-brand-600 to-brand-700 rounded-2xl p-5 shadow-lg shadow-brand-200 mb-4">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-semibold text-brand-100 uppercase tracking-wider">
              MM Smartphone
            </p>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${phoneObjectiveMet ? "bg-emerald-400 text-emerald-900" : "bg-white/15 text-brand-200"}`}>
              {phoneObjectiveMet ? "Objetivo cumplido" : "Por debajo del mínimo"}
            </span>
          </div>
          <p className="text-2xl font-bold text-white mt-0.5">
            {monthlySales}
            <span className="text-lg font-normal text-brand-200">/</span>
            <input
              type="number"
              min="1"
              value={totalTarget}
              onChange={(e) => {
                const v = Math.max(1, parseInt(e.target.value) || 85)
                setMonthlyTarget(v)
              }}
              className="w-16 bg-white/20 text-white text-lg font-normal rounded-lg px-2 py-0.5 inline-block align-middle focus:outline-none focus:ring-2 focus:ring-white/40 border-0 tabular-nums"
            />
          </p>
          <div className="relative w-full bg-white/15 rounded-full h-2.5 mt-3 mb-1 overflow-hidden">
            <div
              className="bg-white h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, mmPercent)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-brand-200">
            <span>0</span>
            <span className={mmPercent >= 100 ? "text-emerald-300 font-bold" : ""}>100%</span>
          </div>
          <p className="text-xs text-brand-200 mt-2">
            {commissionEnabled
              ? `Comisiones habilitadas — Tier ${currentTier}`
              : `Requiere ${totalTarget} smartphones + ${premiumT1Units} premium para acceder a incentivos`}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card">
          <h2 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-brand-100 flex items-center justify-center text-xs text-brand-600 font-bold">P</span>
            Pilar — comisiones
          </h2>
          {!commissionEnabled && (
            <p className="text-xs text-slate-400 mb-3">
              Requiere {totalTarget} smartphones + {premiumT1Units} premium para acceder a comisiones
            </p>
          )}
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-400 border-b border-slate-100">
                  <th className="text-left font-semibold px-4 pb-2">Modelo</th>
                  <th className="text-center font-semibold pb-2 px-2">Ud.</th>
                  <th className={`text-right font-semibold pb-2 px-3 ${currentTier === 1 ? "text-brand-600" : ""}`}>T1</th>
                  <th className={`text-right font-semibold pb-2 px-3 ${currentTier === 2 ? "text-emerald-600" : ""}`}>T2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {state.monthlyObjectives.commissionTargets.map((ct) => {
                  const ps = productSales.find((p) => p.product.id === ct.productId)
                  const sold = ps?.total ?? 0
                  const estT1 = sold * ct.commission75
                  const estT2 = sold * ct.commission100
                  const t1Active = commissionEnabled && currentTier !== null
                  const t2Active = commissionEnabled && currentTier === 2
                  return (
                    <tr key={ct.productId} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-700">{ps?.product.name ?? ct.productId}</span>
                          {ct.isPriority && <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">Prioridad</span>}
                        </div>
                      </td>
                      <td className="text-center font-bold text-slate-900 tabular-nums py-2 px-2">{sold}</td>
                      <td className={`text-right tabular-nums py-2 px-3 ${!t1Active ? "opacity-40" : ""}`}>
                        <span className="text-xs text-slate-400">{ct.commission75.toLocaleString("es-ES")}€/u</span>
                        <br />
                        <span className={`font-semibold ${currentTier === 1 ? "text-brand-600" : "text-slate-800"}`}>{estT1.toLocaleString("es-ES")}€</span>
                      </td>
                      <td className={`text-right tabular-nums py-2 px-3 ${!t2Active ? "opacity-40" : ""}`}>
                        <span className="text-xs text-slate-400">{ct.commission100.toLocaleString("es-ES")}€/u</span>
                        <br />
                        <span className={`font-semibold ${currentTier === 2 ? "text-emerald-600" : "text-slate-800"}`}>{estT2.toLocaleString("es-ES")}€</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot className="border-t-2 border-slate-200">
                <tr className="font-bold text-slate-900">
                  <td className="py-3 px-4 text-sm">Total</td>
                  <td className="text-center tabular-nums py-3 px-2">
                    {state.monthlyObjectives.commissionTargets.reduce((s, ct) => {
                      const ps = productSales.find((p) => p.product.id === ct.productId)
                      return s + (ps?.total ?? 0)
                    }, 0)}
                  </td>
                  <td className={`text-right tabular-nums py-3 px-3 ${currentTier === 1 ? "text-brand-600" : "text-slate-400"}`}>
                    {state.monthlyObjectives.commissionTargets.reduce((s, ct) => {
                      const ps = productSales.find((p) => p.product.id === ct.productId)
                      const sold = ps?.total ?? 0
                      return s + sold * ct.commission75
                    }, 0).toLocaleString("es-ES")}€
                  </td>
                  <td className={`text-right tabular-nums py-3 px-3 ${currentTier === 2 ? "text-emerald-600" : "text-slate-400"}`}>
                    {state.monthlyObjectives.commissionTargets.reduce((s, ct) => {
                      const ps = productSales.find((p) => p.product.id === ct.productId)
                      const sold = ps?.total ?? 0
                      return s + sold * ct.commission100
                    }, 0).toLocaleString("es-ES")}€
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card">
          <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-amber-100 flex items-center justify-center text-xs text-amber-600 font-bold">P</span>
            Objetivo Premium
          </h2>
          <div className="flex items-center gap-4 mb-3">
            <div className="flex-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Reno + Find vendidos
              </label>
              <p className="text-2xl font-bold text-slate-900">{premiumSales}</p>
            </div>
            <div className="flex-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Objetivo
              </label>
              <p className="text-2xl font-bold text-slate-900">{premiumT1Units}</p>
            </div>
          </div>
          {!phoneObjectiveMet && (
            <p className="text-xs text-slate-400 -mt-2 mb-2">
              Primero alcanza el objetivo de {totalTarget} smartphones
            </p>
          )}
          <div className="relative w-full bg-slate-100 rounded-full h-2.5 mb-2 overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (premiumSales / premiumT2Units) * 100)}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mb-3">{premiumSales} / {premiumT2Units} ud. premium</p>
          <div className="space-y-1.5">
            {state.monthlyObjectives.premiumShareLevels.map((l) => {
              const achieved = phoneObjectiveMet && premiumSales >= l.units
              return (
                <div
                  key={l.tier}
                  className={`flex items-center justify-between py-2 px-3 rounded-xl text-sm ${
                    achieved
                      ? currentTier === l.tier
                        ? "bg-amber-50 text-amber-700 font-semibold"
                        : "bg-emerald-50 text-emerald-700 font-semibold"
                      : "bg-slate-50 text-slate-400"
                  }`}
                >
                  <span>T{l.tier}: {l.units} ud. premium</span>
                  <span className="tabular-nums">
                    {achieved
                      ? currentTier === l.tier ? "Tier actual ✓" : "Superado ✓"
                      : `Faltan ${Math.max(0, l.units - premiumSales)} ud.`}
                  </span>
                </div>
              )
            })}
          </div>
          {commissionEnabled && (
            <p className="text-sm font-semibold text-amber-600 mt-3">
              Comisiones al Tier {currentTier} — {currentTier === 2 ? "máximo" : "base"}
            </p>
          )}
        </div>
      </div>

      <button
        onClick={handleEditSales}
        className="w-full bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 active:from-brand-800 active:to-brand-700 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg shadow-brand-200/60 transition-all duration-200 text-base mb-2.5"
      >
        {todayReport ? "Editar ventas de hoy" : "Registrar ventas"}
      </button>

      <button
        onClick={() => router.push("/stock")}
        className="w-full bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-medium py-3.5 px-6 rounded-2xl border border-slate-200 shadow-soft transition-all duration-200 text-sm mb-6"
      >
        Actualizar stock
      </button>

      {hasStock && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card">
          <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-emerald-100 flex items-center justify-center text-xs text-emerald-600 font-bold">
              ≡
            </span>
            Stock disponible
          </h2>
          <div className="space-y-4">
            {Object.entries(stockByCategory).map(([category, items]) => (
              <div key={category}>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                  {category}
                </p>
                <div className="space-y-1">
                  {items.map((item) => (
                    <div key={item.name}>
                      <div className="flex items-center justify-between py-1.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors">
                        <span className="text-sm text-slate-700">
                          {item.name}
                        </span>
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {item.items.reduce((s, i) => s + i.quantity, 0)}
                        </span>
                      </div>
                      {item.colors && item.colors.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 px-2 pb-2">
                          {item.items.map((i) => (
                            i.quantity > 0 && i.color ? (
                              <span key={i.color} className="text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                                {i.color}: {i.quantity}
                              </span>
                            ) : null
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
    </div>
  )
}
