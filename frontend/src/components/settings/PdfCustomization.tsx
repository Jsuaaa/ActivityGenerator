import { useRef } from 'react'
import type { ChangeEvent, Dispatch, SetStateAction } from 'react'
import type { PdfConfig } from '@/types/domain'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Label } from '@/components/ui/Label'
import { Select } from '@/components/ui/Select'
import { Switch } from '@/components/ui/Switch'
import { Icons } from '@/components/Icons'
import { PDF_FONTS } from '@/constants'

interface PdfCustomizationProps {
  pdf: PdfConfig
  setPdf: Dispatch<SetStateAction<PdfConfig>>
  onLogoTooLarge?: () => void
}

export function PdfCustomization({ pdf, setPdf, onLogoTooLarge }: PdfCustomizationProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<PdfConfig>) => setPdf({ ...pdf, ...patch })

  const onLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 1024 * 1024) {
      onLogoTooLarge?.()
      return
    }
    const reader = new FileReader()
    // readAsDataURL siempre produce una data URL (string).
    reader.onload = () => set({ logo: reader.result as string })
    reader.readAsDataURL(f)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personalización del PDF</CardTitle>
        <CardDescription>Cómo se verá la actividad al imprimirse.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="pdf-title">Título</Label>
          <Input
            id="pdf-title"
            value={pdf.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="Animales de la sabana"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pdf-sub" hint="Opcional">
            Subtítulo / Instrucciones
          </Label>
          <Textarea
            id="pdf-sub"
            value={pdf.subtitle}
            onChange={(e) => set({ subtitle: e.target.value })}
            placeholder="Encuentra las palabras escondidas. Pueden estar en horizontal, vertical o diagonal."
            rows={2}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pdf-font">Fuente</Label>
          <Select
            id="pdf-font"
            value={pdf.font}
            onChange={(v) => set({ font: v })}
            options={Object.entries(PDF_FONTS).map(([k, v]) => ({
              value: k,
              label: v.label,
            }))}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Logo</Label>
          <div className="flex items-center gap-3">
            {pdf.logo ? (
              <div className="relative">
                <img
                  src={pdf.logo}
                  alt="Vista previa del logo"
                  className="h-12 w-12 object-contain rounded border border-slate-200 bg-white dark:border-slate-800"
                />
                <button
                  onClick={() => set({ logo: null })}
                  className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-slate-900 text-white flex items-center justify-center"
                  aria-label="Eliminar logo"
                >
                  <Icons.X size={10} />
                </button>
              </div>
            ) : (
              <div className="h-12 w-12 rounded border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-400">
                <Icons.Image size={16} />
              </div>
            )}
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <Icons.Upload size={13} />
              {pdf.logo ? 'Cambiar logo' : 'Subir logo'}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onLogoUpload}
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 -mx-5 px-5 pt-4 mt-4">
          <div>
            <Label className="text-xs">Incluir hoja de respuestas</Label>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Añade una segunda página con la solución completa.
            </p>
          </div>
          <Switch
            checked={pdf.includeAnswerKey}
            onChange={(v) => set({ includeAnswerKey: v })}
          />
        </div>
      </CardContent>
    </Card>
  )
}
