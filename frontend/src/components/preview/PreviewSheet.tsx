import type { ActivityResponse } from '@/types/api'
import type { PdfConfig } from '@/types/domain'
import { PDF_FONTS } from '@/constants'
import { WordSearchGrid } from './WordSearchGrid'
import { WordList } from './WordList'
import { CrosswordGrid } from './CrosswordGrid'
import { Clues } from './Clues'

type SheetPdf = PdfConfig & { showWordList: boolean }

interface PreviewSheetProps {
  result: ActivityResponse | null
  pdf: SheetPdf
  showAnswers: boolean
  isAnswerKey?: boolean
}

// La "hoja" que se imprimirá. Renderiza sopa de letras (cuadrícula + lista de
// palabras) o crucigrama (tablero numerado + pistas) según result.kind.
export function PreviewSheet({ result, pdf, showAnswers, isAnswerKey = false }: PreviewSheetProps) {
  const fontCss =
    (PDF_FONTS as Record<string, { css: string }>)[pdf.font]?.css || PDF_FONTS.geist.css
  if (!result) return null

  const title = pdf.title || 'Actividad'
  const effectiveShow = isAnswerKey ? true : showAnswers
  const isWordsearch = result.kind === 'wordsearch'
  const kindLabel = isWordsearch ? 'Sopa de letras' : 'Crucigrama'

  return (
    <div
      className="pdf-sheet printable mx-auto paper-shadow rounded-sm p-8 md:p-11"
      style={{
        width: '100%',
        maxWidth: '780px',
        aspectRatio: '210 / 297',
        fontFamily: fontCss,
      }}
    >
      <header className="flex items-start justify-between gap-4 pb-5 border-b-2 border-slate-900/90">
        <div className="flex-1 min-w-0">
          <div
            className="mb-2"
            style={{
              fontFamily: "'Geist', system-ui, sans-serif",
              fontSize: '10px',
              fontWeight: 600,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: '#78716c',
            }}
          >
            {isAnswerKey ? 'Hoja de respuestas' : kindLabel}
          </div>
          <h1
            className="font-semibold leading-[1.05] text-slate-900"
            style={{ fontSize: 'clamp(20px, 2.6vw, 30px)' }}
          >
            {title}
          </h1>
          {pdf.subtitle && (
            <p className="mt-1.5 text-[11px] md:text-xs text-slate-600 leading-snug">
              {pdf.subtitle}
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-4 text-[10px] text-slate-500 max-w-sm">
            <div>
              <span className="uppercase tracking-wider text-slate-400">Nombre:</span>
              <span className="inline-block ml-1 border-b border-slate-300 w-32">&nbsp;</span>
            </div>
            <div>
              <span className="uppercase tracking-wider text-slate-400">Fecha:</span>
              <span className="inline-block ml-1 border-b border-slate-300 w-20">&nbsp;</span>
            </div>
          </div>
        </div>
        {pdf.logo && (
          <img src={pdf.logo} alt="logo" className="h-12 max-w-[120px] object-contain" />
        )}
      </header>

      <div className="mt-6 mb-6">
        {result.kind === 'wordsearch' ? (
          <WordSearchGrid
            result={result}
            showAnswers={effectiveShow}
            fontCss={fontCss}
            accent={pdf.accent}
          />
        ) : (
          <CrosswordGrid
            result={result}
            showAnswers={effectiveShow}
            fontCss={fontCss}
            accent={pdf.accent}
          />
        )}
      </div>

      <div className="mt-4">
        {result.kind === 'wordsearch'
          ? pdf.showWordList && (
              <WordList words={result.placements.map((p) => p.word)} />
            )
          : <Clues placements={result.placements} />}
      </div>
    </div>
  )
}
