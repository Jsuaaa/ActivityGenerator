interface WordListProps {
  words: string[]
}

export function WordList({ words }: WordListProps) {
  return (
    <div className="text-[11px] text-slate-700">
      <h4 className="font-semibold mb-2 uppercase tracking-wide text-[10px] text-slate-500">
        Encuentra estas palabras
      </h4>
      <ul className="grid grid-cols-3 gap-x-4 gap-y-1">
        {words.map((w) => (
          <li key={w} className="font-medium tracking-wide">
            {w}
          </li>
        ))}
      </ul>
    </div>
  )
}
