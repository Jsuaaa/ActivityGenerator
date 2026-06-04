import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icons } from '@/components/Icons'

interface AccordionCtx {
  open: Set<string>
  toggle: (id: string) => void
}

const AccordionContext = createContext<AccordionCtx | null>(null)

const useAccordion = (): AccordionCtx => {
  const ctx = useContext(AccordionContext)
  if (!ctx) throw new Error('AccordionItem must be used within an Accordion')
  return ctx
}

interface AccordionProps {
  children?: ReactNode
  defaultOpen?: string[]
  className?: string
}

export const Accordion = ({ children, defaultOpen = [], className = '' }: AccordionProps) => {
  const [open, setOpen] = useState<Set<string>>(new Set(defaultOpen))
  const toggle = (id: string) => {
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  return (
    <AccordionContext.Provider value={{ open, toggle }}>
      <div className={cn('divide-y divide-slate-200 dark:divide-slate-800', className)}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

interface AccordionItemProps {
  id: string
  title?: ReactNode
  icon?: ReactNode
  children?: ReactNode
  badge?: ReactNode
}

export const AccordionItem = ({ id, title, icon, children, badge }: AccordionItemProps) => {
  const { open, toggle } = useAccordion()
  const isOpen = open.has(id)
  return (
    <div>
      <button
        onClick={() => toggle(id)}
        className="flex w-full items-center justify-between py-3 text-left ring-focus rounded-sm group"
        aria-expanded={isOpen}
      >
        <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
          {icon}
          {title}
          {badge && (
            <span className="ml-1 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              {badge}
            </span>
          )}
        </span>
        <Icons.Chevron
          className={cn('text-slate-400 transition-transform', isOpen && 'rotate-180')}
          size={16}
        />
      </button>
      {isOpen && <div className="pb-4 animate-fade-in">{children}</div>}
    </div>
  )
}
