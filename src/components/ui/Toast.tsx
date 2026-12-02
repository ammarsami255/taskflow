import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn, uid } from '../../lib/utils'

export type ToastTone = 'success' | 'error' | 'info'

interface ToastItem {
  id: string
  title: string
  description?: string
  tone: ToastTone
}

interface ToastContextValue {
  toast: (options: { title: string; description?: string; tone?: ToastTone }) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const toneStyles: Record<ToastTone, { icon: ReactNode; accent: string }> = {
  success: {
    icon: <CheckCircle2 className="size-4 text-emerald-500" aria-hidden />,
    accent: 'bg-emerald-500',
  },
  error: {
    icon: <AlertCircle className="size-4 text-red-500" aria-hidden />,
    accent: 'bg-red-500',
  },
  info: {
    icon: <Info className="size-4 text-blue-500" aria-hidden />,
    accent: 'bg-blue-500',
  },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timers = useRef(new Map<string, number>())

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
  }, [])

  const toast = useCallback(
    ({ title, description, tone = 'success' }: { title: string; description?: string; tone?: ToastTone }) => {
      const id = uid('toast')
      setToasts((current) => [...current.slice(-2), { id, title, description, tone }])
      const timer = window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== id))
        timers.current.delete(id)
      }, 4200)
      timers.current.set(id, timer)
    },
    [],
  )

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-80"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className="pointer-events-auto relative flex animate-slide-in-right items-start gap-3 overflow-hidden rounded-xl border border-border bg-elevated p-3.5 pl-4 shadow-pop"
          >
            <span className={cn('absolute inset-y-0 left-0 w-0.5', toneStyles[item.tone].accent)} />
            <span className="mt-0.5 shrink-0">{toneStyles[item.tone].icon}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-fg">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="-mr-1 -mt-1 shrink-0 rounded-md p-1 text-fg-subtle transition-colors hover:bg-surface-2 hover:text-fg"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within a ToastProvider')
  return context
}
