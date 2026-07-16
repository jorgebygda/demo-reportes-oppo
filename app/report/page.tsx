"use client"

import { Suspense, useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import ProductCard from "@/components/ProductCard"

function ReportContent() {
  const { state, dispatch, saveDailyReport, loadSalesFromReport } = useApp()
  const router = useRouter()

  const [selectedCategory, setSelectedCategory] = useState<string>("Todas")
  const [colorSelections, setColorSelections] = useState<Record<string, string>>({})

  useEffect(() => {
    const existing = state.dailyReports.find((r) => r.date === state.reportDate)
    if (existing) {
      loadSalesFromReport(existing)
    } else {
      dispatch({ type: "LOAD_SALES_FROM_REPORT", payload: { id: "", date: state.reportDate, sales: [], stock: [], completed: false, createdAt: "" } })
    }
  }, [state.reportDate])

  useEffect(() => {
    const hasSales = state.currentSales.length > 0
    setColorSelections((prev) => {
      const next = { ...prev }
      if (hasSales) {
        for (const s of state.currentSales) {
          const c = s.color ?? ""
          if (c) next[s.productId] = c
        }
      }
      return next
    })
  }, [state.currentSales])

  const categories = useMemo(() => {
    const cats = Array.from(new Set(state.products.map((p) => p.category)))
    return ["Todas", ...cats]
  }, [state.products])

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "Todas") return state.products
    return state.products.filter((p) => p.category === selectedCategory)
  }, [state.products, selectedCategory])

  const getSales = (productId: string, color: string) =>
    state.currentSales.find((s) => s.productId === productId && (s.color ?? "") === color)?.quantity ?? 0

  const getStock = (productId: string, color: string) =>
    state.currentStock.find((s) => s.productId === productId && (s.color ?? "") === color)?.quantity ?? 0

  const getColorKey = (productId: string) => {
    const p = state.products.find((x) => x.id === productId)
    if (!p?.colors?.length) return ""
    return colorSelections[productId] ?? p.colors[0]
  }

  const handleColorChange = (productId: string, color: string) => {
    setColorSelections((prev) => ({ ...prev, [productId]: color }))
  }

  const handleSaleChange = (productId: string, delta: number) => {
    const c = getColorKey(productId)
    const current = getSales(productId, c)
    const newSale = Math.max(0, current + delta)
    dispatch({
      type: "SET_SALE",
      payload: { productId, color: c, quantity: newSale },
    })
    const diff = newSale - current
    if (diff !== 0) {
      const stock = getStock(productId, c)
      dispatch({
        type: "SET_STOCK",
        payload: { productId, color: c, quantity: Math.max(0, stock - diff) },
      })
    }
  }

  const handleSaleSet = (productId: string, value: number) => {
    const c = getColorKey(productId)
    const prev = getSales(productId, c)
    const diff = value - prev
    dispatch({
      type: "SET_SALE",
      payload: { productId, color: c, quantity: value },
    })
    if (diff !== 0) {
      const stock = getStock(productId, c)
      dispatch({
        type: "SET_STOCK",
        payload: { productId, color: c, quantity: Math.max(0, stock - diff) },
      })
    }
  }

  const handleStockChange = (productId: string, delta: number) => {
    const c = getColorKey(productId)
    const current = getStock(productId, c)
    dispatch({
      type: "SET_STOCK",
      payload: { productId, color: c, quantity: Math.max(0, current + delta) },
    })
  }

  const handleStockSet = (productId: string, value: number) => {
    const c = getColorKey(productId)
    dispatch({
      type: "SET_STOCK",
      payload: { productId, color: c, quantity: Math.max(0, value) },
    })
  }

  const handleSave = async () => {
    await saveDailyReport()
    router.push("/")
  }

  const hasSales = state.currentSales.some((s) => s.quantity > 0)

  return (
    <div className="px-4 pt-6 pb-28">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse-dot" />
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            {state.storeName}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Registrar Ventas
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Registrá las ventas del día
        </p>
      </div>

      <div className="mb-5">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
          Fecha
        </label>
        <input
          type="date"
          value={state.reportDate}
          onChange={(e) =>
            dispatch({ type: "SET_REPORT_DATE", payload: e.target.value })
          }
          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-400 transition-all shadow-soft"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              selectedCategory === cat
                ? "bg-brand-600 text-white shadow-md shadow-brand-200"
                : "bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:text-slate-700 shadow-soft"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {filteredProducts.map((product) => {
          const colorKey = getColorKey(product.id)
          return (
            <ProductCard
              key={product.id}
              name={product.name}
              unit={product.unit}
              colors={product.colors}
              selectedColor={colorKey}
              onColorChange={(c) => handleColorChange(product.id, c)}
              stockValue={getStock(product.id, colorKey)}
              saleValue={getSales(product.id, colorKey)}
              hideSales={false}
              onStockChange={(delta) => handleStockChange(product.id, delta)}
              onSaleChange={(delta) => handleSaleChange(product.id, delta)}
              onStockSet={(value) => handleStockSet(product.id, value)}
              onSaleSet={(value) => handleSaleSet(product.id, value)}
            />
          )
        })}
      </div>

      <div className="fixed bottom-20 left-4 right-4 max-w-lg mx-auto z-40">
        <button
          onClick={handleSave}
          disabled={!hasSales}
          className="w-full bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 active:from-brand-800 active:to-brand-700 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg shadow-brand-200/60 transition-all duration-200 text-base disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
        >
          Guardar Ventas
        </button>
      </div>
    </div>
  )
}

export default function ReportPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 pt-6 text-sm text-slate-400">Cargando...</div>
      }
    >
      <ReportContent />
    </Suspense>
  )
}
