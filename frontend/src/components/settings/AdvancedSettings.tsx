import type { Dispatch, SetStateAction } from 'react'
import type { Alphabet, OrientationId } from '@/types/api'
import type { ActivityType, Difficulty, Settings } from '@/types/domain'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Accordion, AccordionItem } from '@/components/ui/Accordion'
import { Segmented } from '@/components/ui/Segmented'
import { Checkbox } from '@/components/ui/Checkbox'
import { Switch } from '@/components/ui/Switch'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Icons } from '@/components/Icons'
import { cn } from '@/lib/cn'
import { ORIENTATION_GROUPS, DIFFICULTY_PRESETS } from '@/constants'

interface AdvancedSettingsProps {
  type: ActivityType
  settings: Settings
  setSettings: Dispatch<SetStateAction<Settings>>
}

export function AdvancedSettings({ type, settings, setSettings }: AdvancedSettingsProps) {
  const set = (patch: Partial<Settings>) => setSettings({ ...settings, ...patch })

  const toggleOrient = (id: OrientationId) => {
    const has = settings.orientations.includes(id)
    if (has && settings.orientations.length === 1) return // mantener al menos 1
    set({
      orientations: has
        ? settings.orientations.filter((x) => x !== id)
        : [...settings.orientations, id],
    })
  }

  const applyDifficulty = (d: Difficulty) => {
    const preset = DIFFICULTY_PRESETS[d]
    set({ difficulty: d, ...preset })
  }

  const isWordsearch = type === 'wordsearch'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuración</CardTitle>
        <CardDescription>Tamaño, dificultad e idioma.</CardDescription>
      </CardHeader>
      <CardContent className="pt-2 pb-2">
        <Accordion defaultOpen={['grid', 'lang']}>
          <AccordionItem
            id="grid"
            icon={<Icons.Grid size={14} className="text-slate-500" />}
            title="Tamaño de grilla"
            badge={`${settings.gridSize}×${settings.gridSize}`}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[12, 15, 18, 20].map((n) => (
                  <button
                    key={n}
                    onClick={() => set({ gridSize: n })}
                    className={cn(
                      'h-8 px-3 rounded-md text-xs font-medium border ring-focus transition-colors',
                      settings.gridSize === n
                        ? 'bg-ink text-[var(--ink-fg)] border-ink'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800',
                    )}
                  >
                    {n}×{n}
                  </button>
                ))}
                <span className="text-slate-300 mx-1">|</span>
                <Label className="text-[11px] text-slate-500">Custom:</Label>
                <Input
                  type="number"
                  min={6}
                  max={30}
                  value={settings.gridSize}
                  onChange={(e) => {
                    const v = Math.max(6, Math.min(30, +e.target.value || 6))
                    set({ gridSize: v })
                  }}
                  className="w-16 h-8 text-xs"
                  aria-label="Tamaño custom"
                />
              </div>
            </div>
          </AccordionItem>

          {isWordsearch && (
            <AccordionItem
              id="diff"
              icon={<Icons.Sliders size={14} className="text-slate-500" />}
              title="Dificultad"
              badge={{ easy: 'Fácil', medium: 'Media', hard: 'Difícil' }[settings.difficulty]}
            >
              <Segmented
                value={settings.difficulty}
                onChange={(v) => applyDifficulty(v as Difficulty)}
                options={[
                  { value: 'easy', label: 'Fácil' },
                  { value: 'medium', label: 'Media' },
                  { value: 'hard', label: 'Difícil' },
                ]}
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                La dificultad ajusta tamaño de grilla y orientaciones. Puedes seguir
                personalizando abajo.
              </p>
            </AccordionItem>
          )}

          {isWordsearch && (
            <AccordionItem
              id="orient"
              icon={<Icons.Refresh size={14} className="text-slate-500" />}
              title="Orientaciones permitidas"
              badge={`${settings.orientations.length} activas`}
            >
              <div className="space-y-2">
                {Object.entries({
                  Básicas: ORIENTATION_GROUPS.base,
                  Diagonales: ORIENTATION_GROUPS.diag,
                  Invertidas: ORIENTATION_GROUPS.reverse,
                }).map(([group, opts]) => (
                  <div key={group}>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                      {group}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {opts.map((o) => {
                        const checked = settings.orientations.includes(o.id)
                        return (
                          <label
                            key={o.id}
                            className={cn(
                              'flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer',
                              checked
                                ? 'border-ink bg-ink-soft text-slate-900 dark:text-slate-50'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60',
                            )}
                          >
                            <Checkbox checked={checked} onChange={() => toggleOrient(o.id)} />
                            <span className="leading-none">{o.label}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </AccordionItem>
          )}

          <AccordionItem
            id="lang"
            icon={<Icons.Letters size={14} className="text-slate-500" />}
            title="Idioma del alfabeto"
            badge={settings.alphabet}
          >
            <Segmented
              value={settings.alphabet}
              onChange={(v) => set({ alphabet: v as Alphabet })}
              options={[
                { value: 'ES', label: 'Español (incluye Ñ)' },
                { value: 'EN', label: 'Inglés' },
              ]}
            />
          </AccordionItem>

          {isWordsearch && (
            <AccordionItem
              id="list"
              icon={<Icons.FileText size={14} className="text-slate-500" />}
              title="Lista de palabras"
              badge={settings.showWordList ? 'Visible' : 'Oculta'}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label className="text-xs">Mostrar la lista debajo del PDF</Label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Oculta para dificultad extra: solo cuadrícula.
                  </p>
                </div>
                <Switch
                  checked={settings.showWordList}
                  onChange={(v) => set({ showWordList: v })}
                />
              </div>
            </AccordionItem>
          )}
        </Accordion>
      </CardContent>
    </Card>
  )
}
