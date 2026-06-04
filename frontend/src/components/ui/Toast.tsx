import type { ReactNode } from 'react'
import { useCallback, useState } from 'react'
import { cn } from '../../lib/cn'
import { Icons } from '../Icons'
import { ToastContext } from './toast-context'
import type { ToastContextValue } from './toast-context'
import type { Toast } from '@/types/domain'

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback<ToastContextValue['push']>((t) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((x) => [...x, { id, ...t }])
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), t.duration || 3000)
  }, [])
  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'flex items-start gap-3 rounded-lg border bg-white p-3 shadow-lg animate-fade-in min-w-[280px]',
              'dark:bg-slate-900 dark:border-slate-800',
              t.variant === 'error' && 'border-red-200 dark:border-red-900',
              t.variant === 'success' && 'border-emerald-200 dark:border-emerald-900',
              !t.variant && 'border-slate-200',
            )}
          >
            <div
              className={cn(
                'mt-0.5',
                t.variant === 'error' && 'text-red-500',
                t.variant === 'success' && 'text-emerald-500',
                !t.variant && 'text-accent',
              )}
            >
              {t.variant === 'error' ? (
                <Icons.AlertCircle />
              ) : t.variant === 'success' ? (
                <Icons.Check />
              ) : (
                <Icons.Info />
              )}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-slate-900 dark:text-slate-50">{t.title}</div>
              {t.description && (
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.description}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
