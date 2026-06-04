import { cn } from '@/lib/cn'
import { Icons } from '@/components/Icons'

interface CheckboxProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  id?: string
  disabled?: boolean
  className?: string
}

export const Checkbox = ({ checked, onChange, id, disabled, className = '' }: CheckboxProps) => (
  <button
    type="button"
    id={id}
    role="checkbox"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange && onChange(!checked)}
    className={cn(
      'h-4 w-4 rounded border ring-focus transition-colors flex items-center justify-center shrink-0',
      checked
        ? 'bg-ink border-ink'
        : 'bg-white border-slate-300 dark:bg-slate-900 dark:border-slate-700',
      disabled && 'opacity-50 cursor-not-allowed',
      className,
    )}
  >
    {checked && <Icons.Check size={11} strokeWidth={3} style={{ color: 'var(--ink-fg)' }} />}
  </button>
)
