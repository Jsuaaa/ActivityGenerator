import type { Dispatch, SetStateAction } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { SAMPLE, DEFAULT_SETTINGS, DEFAULT_PDF, rid } from '@/constants'
import { validateWord } from '@/lib/validation'
import { postWordSearch } from '@/api/wordsearch'
import { postCrossword } from '@/api/crossword'
import type { ActivityType, PdfConfig, Phase, Settings, Word } from '@/types/domain'
import type {
  ActivityResponse,
  CrosswordRequest,
  WordSearchRequest,
} from '@/types/api'

export interface UseActivityGenerator {
  type: ActivityType
  setType: Dispatch<SetStateAction<ActivityType>>
  words: Word[]
  setWords: Dispatch<SetStateAction<Word[]>>
  settings: Settings
  setSettings: Dispatch<SetStateAction<Settings>>
  pdf: PdfConfig
  setPdf: Dispatch<SetStateAction<PdfConfig>>
  result: ActivityResponse | null
  phase: Phase
  error: string | null
  showAnswers: boolean
  setShowAnswers: Dispatch<SetStateAction<boolean>>
  dirty: boolean
  generate: () => Promise<void>
  applyExternalResult: (res: ActivityResponse) => void
}

// Firma de las entradas que afectan al resultado. Si cambia respecto a la
// última generación, hay cambios pendientes (dirty) — derivado sin effects.
function inputSignature(
  type: ActivityType,
  words: Word[],
  crosswordWords: Word[],
  settings: Settings,
): string {
  const list = type === 'wordsearch' ? words : crosswordWords
  return JSON.stringify({
    type,
    items: list.map((w) => [w.value, w.clue]),
    gridSize: settings.gridSize,
    orientations: settings.orientations,
    alphabet: settings.alphabet,
  })
}

// Orquesta estado y generación. A diferencia del prototipo (generación en
// cliente), aquí la generación es por API: generate() es async y llama al backend.
export function useActivityGenerator(): UseActivityGenerator {
  const [type, setType] = useState<ActivityType>('wordsearch')
  const [words, setWordsState] = useState<Word[]>(() =>
    SAMPLE.wordsearch.map((w) => ({ ...w, id: rid() })),
  )
  const [crosswordWords, setCrosswordWords] = useState<Word[]>(() =>
    SAMPLE.crossword.map((w) => ({ ...w, id: rid() })),
  )
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [pdf, setPdf] = useState<PdfConfig>(DEFAULT_PDF)
  const [result, setResult] = useState<ActivityResponse | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [showAnswers, setShowAnswers] = useState(false)

  // Firma de las entradas con las que se generó el resultado actual.
  const [generatedSig, setGeneratedSig] = useState<string | null>(null)

  // Token para descartar respuestas obsoletas (race de peticiones).
  const reqIdRef = useRef<number>(0)

  const activeWords = type === 'wordsearch' ? words : crosswordWords
  const setActiveWords = type === 'wordsearch' ? setWordsState : setCrosswordWords

  const currentSig = inputSignature(type, words, crosswordWords, settings)
  const dirty = currentSig !== generatedSig

  const generate = useCallback(async () => {
    const reqId = ++reqIdRef.current
    const sig = inputSignature(type, words, crosswordWords, settings)
    setPhase('generating')
    setError(null)
    try {
      let res: ActivityResponse
      if (type === 'wordsearch') {
        const valid = words
          .map((w) => w.value)
          .filter((v) => validateWord(v, settings.alphabet).ok)
        const payload: WordSearchRequest = {
          words: valid,
          size: settings.gridSize,
          orientations: settings.orientations.length ? settings.orientations : ['H'],
          alphabet: settings.alphabet,
        }
        if (settings.seed != null) payload.seed = settings.seed
        res = await postWordSearch(payload)
      } else {
        const entries = crosswordWords
          .map((w) => ({ word: w.value, clue: w.clue }))
          .filter((it) => validateWord(it.word, settings.alphabet).ok)
        const payload: CrosswordRequest = {
          entries,
          size: settings.gridSize,
          alphabet: settings.alphabet,
        }
        if (settings.seed != null) payload.seed = settings.seed
        res = await postCrossword(payload)
      }
      if (reqId !== reqIdRef.current) return // respuesta obsoleta
      setResult(res)
      setPhase(res.placements?.length ? 'ready' : 'error')
      setGeneratedSig(sig)
    } catch (e: unknown) {
      if (reqId !== reqIdRef.current) return
      const message = e instanceof Error ? e.message : ''
      setError(message || 'Error de red al generar la actividad.')
      setPhase('error')
    }
  }, [type, words, crosswordWords, settings])

  // Inyecta un resultado generado fuera del formulario (p. ej. desde el chat).
  // Lo marca como limpio fijando la firma generada a la firma de entrada actual,
  // para que el preview y la descarga a PDF lo consideren descargable.
  const applyExternalResult = useCallback(
    (res: ActivityResponse) => {
      reqIdRef.current++ // descarta cualquier generación del formulario en vuelo
      setResult(res)
      setPhase(res.placements?.length ? 'ready' : 'error')
      setShowAnswers(false)
      setError(null)
      setGeneratedSig(inputSignature(type, words, crosswordWords, settings))
    },
    [type, words, crosswordWords, settings],
  )

  // Mantiene una referencia estable a la última versión de generate().
  const generateRef = useRef(generate)
  useEffect(() => {
    generateRef.current = generate
  }, [generate])

  // Genera una vez al montar (diferido para no llamar setState de forma
  // síncrona dentro del effect).
  useEffect(() => {
    const id = setTimeout(() => generateRef.current(), 0)
    return () => clearTimeout(id)
  }, [])

  return {
    type,
    setType,
    words: activeWords,
    setWords: setActiveWords,
    settings,
    setSettings,
    pdf,
    setPdf,
    result,
    phase,
    error,
    showAnswers,
    setShowAnswers,
    dirty,
    generate,
    applyExternalResult,
  }
}
