import type { ReactNode } from 'react'

interface TipProps {
  label: ReactNode
  children?: ReactNode
}

export const Tip = ({ label, children }: TipProps) => (
  <span className="relative group">
    {children}
    <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-8 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity dark:bg-slate-700">
      {label}
    </span>
  </span>
)
