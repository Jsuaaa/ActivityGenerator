import { createContext } from 'react'
import type { Toast } from '@/types/domain'

export interface ToastContextValue {
  push: (t: Omit<Toast, 'id'>) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
