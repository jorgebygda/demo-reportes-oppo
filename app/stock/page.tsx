"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import ProductCard from "@/components/ProductCard"

export default function StockPage() {
  const { state, dispatch, saveStockUpdate } = useApp()
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas")
  const [colorSelections, setColorSelections] = useState<Record<string, string>>({})

  const categories = useMemo(() => {
    const cats = Array.from(new Set(state.products.map((p) => p.category)))
    return ["Todas", ...cats]
  }, [state.products])

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "Todas") return state.products
    return state.products.filter((p) => p.category === selectedCategory)
  }, [state.products, selectedCategory])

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
    await saveStockUpdate()
    router.push("/")
  }

  return (
    <div className="px-4 pt-6 pb-28">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-dot" />
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            {state.storeName}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Actualizar Stock
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Actualizá cuando llegue mercadería nueva
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              selectedCategory === cat
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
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
              saleValue={0}
              hideSales
              onStockChange={(delta) => handleStockChange(product.id, delta)}
              onStockSet={(value) => handleStockSet(product.id, value)}
              onSaleChange={() => {}}
              onSaleSet={() => {}}
            />
          )
        })}
      </div>

      <div className="fixed bottom-20 left-4 right-4 max-w-lg mx-auto z-40">
        <button
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 active:from-emerald-800 active:to-emerald-700 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-200/60 transition-all duration-200 text-base"
        >
          Guardar Stock
        </button>
      </div>
    </div>
  )
}
