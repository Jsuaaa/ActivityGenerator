import { useContext } from 'react'
import { ToastContext } from '@/components/ui/toast-context'
import type { ToastContextValue } from '@/components/ui/toast-context'

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>')
  return ctx
}
