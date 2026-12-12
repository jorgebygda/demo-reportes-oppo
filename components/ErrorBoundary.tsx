"use client"

import { Component, ReactNode, ErrorInfo } from "react"

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: undefined }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      const fallback = this.props.fallback ?? (
        <div className="px-4 pt-6 text-center">
          <h2 className="text-red-600 font-semibold">Error cargando el panel</h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
            {this.state.error?.message ?? "Error desconocido"}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-brand-600 text-sm underline"
          >
            Recargar
          </button>
        </div>
      )
      return fallback
    }
    return this.props.children
  }
}
