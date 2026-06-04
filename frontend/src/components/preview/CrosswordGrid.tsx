import type { CSSProperties } from 'react'
import type { CrosswordResponse, CWPlacement } from '@/types/api'
import { cn } from '@/lib/cn'

// Mapa "r,c" -> número de pista, a partir del inicio de cada placement.
function buildNumberMap(placements: CWPlacement[]): Record<string, number> {
  const map: Record<string, number> = {}
  for (const p of placements) {
    if (p.number) map[`${p.row},${p.col}`] = p.number
  }
  return map
}

interface CrosswordGridProps {
  result: CrosswordResponse
  showAnswers: boolean
  fontCss: string
  accent: string
}

export function CrosswordGrid({ result, showAnswers, fontCss, accent }: CrosswordGridProps) {
  const { grid, placements } = result
  const cols = grid[0]?.length || 0
  const numberMap = buildNumberMap(placements)

  return (
    <div className="w-full">
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
          fontFamily: fontCss,
          gap: 0,
          maxWidth: `${Math.min(100, cols * 7)}%`,
          marginInline: 'auto',
        }}
      >
        {grid.map((row, r) =>
          row.map((ch, c) => {
            const isLetter = ch !== null
            const key = `${r},${c}`
            const num = numberMap[key]
            const style: CSSProperties | undefined =
              isLetter && showAnswers ? { color: accent, fontWeight: 600 } : undefined
            // Cada línea se dibuja una sola vez: top/left siempre; bottom/right
            // solo cuando la vecina en esa dirección no es activa. Así la frontera
            // entre dos celdas activas la pinta una única celda (1px sin duplicar)
            // y una palabra aislada conserva su contorno completo de 4 lados.
            const below = grid[r + 1]?.[c] ?? null
            const right = grid[r]?.[c + 1] ?? null
            return (
              <div
                key={key}
                className={cn(
                  'cell text-[clamp(8px,1.5vw,18px)]',
                  isLetter
                    ? cn(
                        'bg-white text-slate-900 border-slate-900/80 border-t border-l',
                        below === null && 'border-b',
                        right === null && 'border-r',
                      )
                    : 'border-0 bg-transparent',
                )}
                style={style}
              >
                {num && <span className="cell-num">{num}</span>}
                {isLetter && showAnswers ? ch : ''}
              </div>
            )
          }),
        )}
      </div>
    </div>
  )
}
