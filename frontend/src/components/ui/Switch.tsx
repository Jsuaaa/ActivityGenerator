import { cn } from '@/lib/cn'

interface SwitchProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  id?: string
  disabled?: boolean
  className?: string
}

export const Switch = ({ checked, onChange, id, disabled, className = '' }: SwitchProps) => (
  <button
    type="button"
    id={id}
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange && onChange(!checked)}
    className={cn(
      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ring-focus',
      checked ? 'bg-ink' : 'bg-slate-200 dark:bg-slate-700',
      disabled && 'opacity-50 cursor-not-allowed',
      className,
    )}
  >
    <span
      className={cn(
        'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform',
        checked ? 'translate-x-[18px]' : 'translate-x-0.5',
      )}
    />
  </button>
)
