import type { CSSProperties } from 'react'
import type { WordSearchResponse } from '@/types/api'

// Construye el set de celdas resaltadas a partir de los path de cada placement.
function buildHighlight(result: WordSearchResponse, showAnswers: boolean): Set<string> {
  if (!showAnswers) return new Set()
  const set = new Set<string>()
  for (const p of result.placements) {
    for (const [r, c] of p.path) set.add(`${r},${c}`)
  }
  return set
}

interface WordSearchGridProps {
  result: WordSearchResponse
  showAnswers: boolean
  fontCss: string
  accent: string
}

export function WordSearchGrid({ result, showAnswers, fontCss, accent }: WordSearchGridProps) {
  const hl = buildHighlight(result, showAnswers)
  const { grid } = result
  const n = grid.length

  return (
    <div className="w-full">
      <div
        className="grid border border-slate-900/80 rounded"
        style={{
          gridTemplateColumns: `repeat(${n}, minmax(0,1fr))`,
          fontFamily: fontCss,
        }}
      >
        {grid.map((row, r) =>
          row.map((ch, c) => {
            const key = `${r},${c}`
            const highlight = hl.has(key)
            const style: CSSProperties | undefined = highlight
              ? {
                  background: `color-mix(in oklch, ${accent} 22%, transparent)`,
                  color: accent,
                  fontWeight: 700,
                }
              : undefined
            return (
              <div
                key={key}
                className="cell border border-slate-300 text-slate-900 text-[clamp(8px,1.4vw,18px)]"
                style={style}
              >
                {ch}
              </div>
            )
          }),
        )}
      </div>
    </div>
  )
}
