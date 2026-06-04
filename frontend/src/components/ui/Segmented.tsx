import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface SegmentedOption {
  value: string
  label: ReactNode
}

interface SegmentedProps {
  value: string
  onChange: (value: string) => void
  options: SegmentedOption[]
  className?: string
}

export const Segmented = ({ value, onChange, options, className = '' }: SegmentedProps) => (
  <div
    role="radiogroup"
    className={cn(
      'inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 text-xs',
      'dark:bg-slate-800 dark:border-slate-800',
      className,
    )}
  >
    {options.map((o) => {
      const active = o.value === value
      return (
        <button
          key={o.value}
          role="radio"
          aria-checked={active}
          onClick={() => onChange(o.value)}
          className={cn(
            'px-2.5 h-7 rounded ring-focus transition-colors font-medium',
            active
              ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-50'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200',
          )}
        >
          {o.label}
        </button>
      )
    })}
  </div>
)
