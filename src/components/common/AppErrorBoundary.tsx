import { Component, type ErrorInfo, type ReactNode } from 'react'

interface AppErrorBoundaryProps {
  children: ReactNode
}

interface AppErrorBoundaryState {
  hasError: boolean
  errorMessage: string
}

/**
 * Prevents uncaught React render errors from leaving an opaque blank dark screen.
 */
export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      errorMessage: '',
    }
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('KAAM-SETU UI ErrorBoundary caught error:', error, info)
    }
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <main
        role="alert"
        className="flex min-h-screen items-center justify-center bg-[#060B18] px-4 py-12 text-slate-100"
      >
        <div className="w-full max-w-lg rounded-3xl border border-rose-500/35 bg-[#0B1429] p-8 text-center shadow-2xl">
          <p className="font-mono text-xs font-semibold tracking-widest text-orange-400 uppercase">
            KAAM-SETU Recovery
          </p>
          <h1 className="font-display mt-3 text-2xl font-extrabold text-white">
            Unable to display this screen
          </h1>
          <p className="mt-3 rounded-xl border border-white/10 bg-[#060B18] px-4 py-3 text-sm text-rose-200">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="gradient-bg-brand mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:opacity-95"
          >
            Reload Application
          </button>
        </div>
      </main>
    )
  }
}
