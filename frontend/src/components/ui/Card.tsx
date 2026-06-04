import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type CardProps = ComponentPropsWithoutRef<'div'>

export const Card = ({ className = '', children, ...rest }: CardProps) => (
  <div
    className={cn(
      'rounded-lg border border-slate-200/90 bg-white',
      'dark:bg-slate-900 dark:border-slate-800',
      className,
    )}
    {...rest}
  >
    {children}
  </div>
)

interface CardSectionProps {
  className?: string
  children?: ReactNode
}

export const CardHeader = ({ className = '', children }: CardSectionProps) => (
  <div className={cn('px-5 pt-5 pb-4', className)}>{children}</div>
)

interface CardTitleProps extends CardSectionProps {
  dot?: boolean
}

export const CardTitle = ({ className = '', children, dot = true }: CardTitleProps) => (
  <div className="flex items-center gap-3 w-full min-w-0">
    <h3
      className={cn(
        'font-display text-[15px] font-semibold tracking-tight text-slate-900 dark:text-slate-50 shrink-0',
        className,
      )}
    >
      {children}
    </h3>
    <span className="section-rule" />
    {dot && <span className="section-dot" />}
  </div>
)

export const CardDescription = ({ className = '', children }: CardSectionProps) => (
  <p className={cn('mt-2 text-xs text-slate-500 dark:text-slate-400', className)}>{children}</p>
)

export const CardContent = ({ className = '', children }: CardSectionProps) => (
  <div className={cn('p-5', className)}>{children}</div>
)
