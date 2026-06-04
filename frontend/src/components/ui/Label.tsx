import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface LabelProps {
  htmlFor?: string
  className?: string
  children?: ReactNode
  hint?: ReactNode
}

export const Label = ({ htmlFor, className = '', children, hint }: LabelProps) => (
  <label
    htmlFor={htmlFor}
    className={cn(
      'text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2',
      className,
    )}
  >
    {children}
    {hint && <span className="text-slate-400 font-normal dark:text-slate-500">{hint}</span>}
  </label>
)
