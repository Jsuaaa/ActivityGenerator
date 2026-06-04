import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icons } from '@/components/Icons'

interface SelectOption {
  value: string
  label: ReactNode
}

interface SelectProps extends Omit<ComponentPropsWithoutRef<'select'>, 'onChange'> {
  value?: string
  onChange?: (value: string) => void
  options: SelectOption[]
  className?: string
  id?: string
}

export const Select = ({ value, onChange, options, className = '', id, ...rest }: SelectProps) => (
  <div className={cn('relative', className)}>
    <select
      id={id}
      value={value}
      onChange={(e) => onChange && onChange(e.target.value)}
      className={cn(
        'h-9 w-full appearance-none rounded-md border border-slate-200 bg-white px-3 pr-8 text-sm shadow-sm ring-focus',
        'dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100',
      )}
      {...rest}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    <Icons.Chevron
      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      size={14}
    />
  </div>
)
