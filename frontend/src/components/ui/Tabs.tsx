import { Children, cloneElement, isValidElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type InjectedTabProps = {
  __tabsValue?: string
  __tabsOnChange?: (value: string) => void
}

interface TabsProps {
  value: string
  onValueChange: (value: string) => void
  children?: ReactNode
  className?: string
}

export const Tabs = ({ value, onValueChange, children, className = '' }: TabsProps) => (
  <div className={className} data-tabs-value={value}>
    {Children.map(children, (child) =>
      isValidElement(child)
        ? cloneElement(child as ReactElement<InjectedTabProps>, {
            __tabsValue: value,
            __tabsOnChange: onValueChange,
          })
        : null,
    )}
  </div>
)

interface TabsListProps extends InjectedTabProps {
  children?: ReactNode
  className?: string
}

export const TabsList = ({ children, __tabsValue, __tabsOnChange, className = '' }: TabsListProps) => (
  <div
    role="tablist"
    className={cn(
      'inline-flex items-center justify-center rounded-md bg-slate-100 p-1 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
      className,
    )}
  >
    {Children.map(children, (child) =>
      isValidElement(child)
        ? cloneElement(child as ReactElement<InjectedTabProps>, { __tabsValue, __tabsOnChange })
        : null,
    )}
  </div>
)

interface TabsTriggerProps extends InjectedTabProps {
  value: string
  children?: ReactNode
  className?: string
}

export const TabsTrigger = ({
  value,
  children,
  __tabsValue,
  __tabsOnChange,
  className = '',
}: TabsTriggerProps) => {
  const active = __tabsValue === value
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={() => __tabsOnChange && __tabsOnChange(value)}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-focus transition-all',
        active
          ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-50'
          : 'hover:text-slate-700 dark:hover:text-slate-200',
        className,
      )}
    >
      {children}
    </button>
  )
}
