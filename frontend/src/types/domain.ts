import type { Alphabet, OrientationId } from './api'

export type Word = { id: string; value: string; clue: string }

export type Difficulty = 'easy' | 'medium' | 'hard'

export type ActivityType = 'wordsearch' | 'crossword'

export type Phase = 'idle' | 'generating' | 'ready' | 'error'

export interface Settings {
  gridSize: number
  difficulty: Difficulty
  orientations: OrientationId[]
  alphabet: Alphabet
  showWordList: boolean
  seed?: number
}

export interface PdfConfig {
  title: string
  subtitle: string
  font: string
  accent: string
  logo: string | null
  includeAnswerKey: boolean
}

export interface Toast {
  id: string
  title: string
  description?: string
  variant?: 'error' | 'success'
  duration?: number
}
