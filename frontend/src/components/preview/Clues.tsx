import type { CWPlacement } from '@/types/api'

interface ClueColumnProps {
  title: string
  items: CWPlacement[]
}

function ClueColumn({ title, items }: ClueColumnProps) {
  return (
    <div>
      <h4 className="font-semibold mb-2 uppercase tracking-wide text-[10px] text-slate-500">
        {title}
      </h4>
      <ul className="space-y-1.5">
        {items.map((p) => (
          <li key={p.word} className="flex gap-1.5">
            <span className="font-semibold text-slate-900 shrink-0">{p.number}.</span>
            <span>
              {p.clue || (
                <em className="text-slate-400">(sin pista) {p.word.toLowerCase()}</em>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface CluesProps {
  placements: CWPlacement[]
}

export function Clues({ placements }: CluesProps) {
  const horiz = placements
    .filter((p) => p.dir === 'H')
    .sort((a, b) => a.number - b.number)
  const vert = placements
    .filter((p) => p.dir === 'V')
    .sort((a, b) => a.number - b.number)

  return (
    <div className="grid grid-cols-2 gap-6 text-[11px] text-slate-700">
      <ClueColumn title="Horizontales" items={horiz} />
      <ClueColumn title="Verticales" items={vert} />
    </div>
  )
}
