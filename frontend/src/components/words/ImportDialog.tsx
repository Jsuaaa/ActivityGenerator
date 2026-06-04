import { useMemo, useState } from 'react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { Segmented } from '@/components/ui/Segmented'
import { Icons } from '@/components/Icons'

export interface ParsedWord {
  value: string
  clue: string
}

type ImportMode = 'lines' | 'csv'

interface ImportDialogProps {
  open: boolean
  onClose: () => void
  onImport: (parsed: ParsedWord[]) => void
}

export function ImportDialog({ open, onClose, onImport }: ImportDialogProps) {
  return (
    <Dialog open={open} onClose={onClose}>
      {/* El cuerpo solo se monta cuando open=true, así su estado se reinicia
          en cada apertura sin necesidad de un effect. */}
      <ImportDialogBody onClose={onClose} onImport={onImport} />
    </Dialog>
  )
}

interface ImportDialogBodyProps {
  onClose: () => void
  onImport: (parsed: ParsedWord[]) => void
}

function ImportDialogBody({ onClose, onImport }: ImportDialogBodyProps) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<ImportMode>('lines')

  const parsed = useMemo<ParsedWord[]>(() => {
    if (!text.trim()) return []
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
    if (mode === 'csv') {
      return lines.map((l) => {
        const [w, ...rest] = l.split(',')
        return { value: (w || '').trim(), clue: rest.join(',').trim() }
      })
    }
    return lines.map((l) => ({ value: l, clue: '' }))
  }, [text, mode])

  return (
    <>
      <div className="px-5 pt-5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Importar palabras
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Una por línea, o CSV (
              <code className="font-mono text-[10px]">palabra,pista</code>) si es crucigrama.
            </p>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Cerrar">
            <Icons.X size={14} />
          </Button>
        </div>
        <div className="mt-3">
          <Segmented
            value={mode}
            onChange={(v) => setMode(v as ImportMode)}
            options={[
              { value: 'lines', label: 'Una por línea' },
              { value: 'csv', label: 'CSV (palabra, pista)' },
            ]}
          />
        </div>
      </div>
      <div className="p-5 space-y-3">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            mode === 'csv'
              ? 'ELEFANTE, Mamífero más grande de la sabana\nMURCIÉLAGO, Vuela de noche\nJIRAFA, Cuello largo'
              : 'ELEFANTE\nMURCIÉLAGO\nJIRAFA\nLEÓN\nCEBRA'
          }
          rows={9}
          className="font-mono text-xs"
        />
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {parsed.length > 0 && (
            <>
              Se importarán{' '}
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {parsed.length}
              </span>{' '}
              palabras.
              {parsed.length > 30 && ' Solo se tomarán las primeras 30.'}
            </>
          )}
        </div>
      </div>
      <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={() => onImport(parsed)} disabled={parsed.length === 0}>
          Importar {parsed.length || ''}
        </Button>
      </div>
    </>
  )
}
