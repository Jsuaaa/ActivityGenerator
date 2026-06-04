import type { PlacementError } from '@/types/api'
import { Button } from '@/components/ui/Button'
import { Icons } from '@/components/Icons'

export function EmptyPreview() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 py-16">
      <div className="h-12 w-12 rounded-full bg-ink-soft flex items-center justify-center text-ink mb-4">
        <Icons.Grid size={22} />
      </div>
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
        Tu actividad aparecerá aquí
      </h3>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
        Añade al menos 5 palabras y pulsa{' '}
        <span className="font-medium text-slate-700 dark:text-slate-300">Generar preview</span>{' '}
        para ver cómo se imprimirá.
      </p>
    </div>
  )
}

export function SkeletonPreview() {
  return (
    <div className="mx-auto w-full max-w-[780px] aspect-[210/297] rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 md:p-10">
      <div className="space-y-3 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="skeleton h-6 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
      <div
        className="mt-6 grid gap-0"
        style={{ gridTemplateColumns: 'repeat(15, minmax(0,1fr))' }}
      >
        {Array.from({ length: 15 * 12 }).map((_, i) => (
          <div key={i} className="skeleton aspect-square m-px" />
        ))}
      </div>
    </div>
  )
}

interface ErrorPreviewProps {
  errors?: PlacementError[]
  message?: string | null
  onFix?: () => void
}

export function ErrorPreview({ errors = [], message, onFix }: ErrorPreviewProps) {
  const isNetwork = !!message && errors.length === 0
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 py-16">
      <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
        <Icons.AlertCircle size={22} />
      </div>
      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
        {isNetwork ? 'No se pudo generar la actividad' : 'Algunas palabras no caben en la grilla'}
      </h3>
      <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-sm">
        {isNetwork
          ? message
          : 'Aumenta el tamaño de grilla, habilita más orientaciones o quita las palabras conflictivas.'}
      </p>
      {errors.length > 0 && (
        <ul className="mt-4 text-left text-xs space-y-1 max-w-sm w-full">
          {errors.slice(0, 6).map((e, i) => (
            <li
              key={i}
              className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-300 rounded px-2.5 py-1.5"
            >
              <span className="font-mono font-semibold">{e.word || '—'}</span>
              <span className="text-amber-700 dark:text-amber-400">·</span>
              <span>{e.reason}</span>
            </li>
          ))}
        </ul>
      )}
      {onFix && (
        <Button variant="outline" className="mt-5" onClick={onFix}>
          {isNetwork ? 'Reintentar' : 'Regenerar'}
        </Button>
      )}
    </div>
  )
}
