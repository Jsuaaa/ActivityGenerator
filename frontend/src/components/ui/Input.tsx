import { forwardRef } from 'react'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

interface InputProps extends ComponentPropsWithoutRef<'input'> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = '', invalid, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        'h-9 w-full rounded-md border bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-slate-400 ring-focus disabled:opacity-50',
        'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500',
        invalid
          ? 'border-red-400 dark:border-red-700'
          : 'border-slate-200 dark:border-slate-800',
        className,
      )}
      {...rest}
    />
  )
})
