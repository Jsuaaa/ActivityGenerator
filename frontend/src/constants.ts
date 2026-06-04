import type { OrientationId } from '@/types/api'
import type { Difficulty, PdfConfig, Settings } from '@/types/domain'

interface SampleItem {
  value: string
  clue: string
}

interface Sample {
  wordsearch: SampleItem[]
  crossword: SampleItem[]
}

export const SAMPLE = {
  wordsearch: [
    { value: 'ELEFANTE', clue: '' },
    { value: 'JIRAFA', clue: '' },
    { value: 'MURCIELAGO', clue: '' },
    { value: 'CEBRA', clue: '' },
    { value: 'GACELA', clue: '' },
    { value: 'LEON', clue: '' },
    { value: 'RINOCERONTE', clue: '' },
    { value: 'HIPOPOTAMO', clue: '' },
  ],
  crossword: [
    { value: 'ELEFANTE', clue: 'Tiene trompa larga y orejas grandes' },
    { value: 'JIRAFA', clue: 'Mamífero del cuello más largo' },
    { value: 'LEON', clue: 'Rey de la sabana' },
    { value: 'CEBRA', clue: 'Caballo con rayas blancas y negras' },
    { value: 'GACELA', clue: 'Antílope veloz y elegante' },
    { value: 'TIGRE', clue: 'Felino anaranjado con rayas' },
  ],
} satisfies Sample

export const DEFAULT_SETTINGS = {
  gridSize: 15,
  difficulty: 'medium',
  orientations: ['H', 'V', 'D1', 'Hr'],
  alphabet: 'ES',
  showWordList: true,
} satisfies Settings

export const DEFAULT_PDF = {
  title: 'Animales de la sabana',
  subtitle:
    'Encuentra las palabras escondidas. Pueden estar en horizontal, vertical o diagonal.',
  font: 'serif',
  accent: '#1a1a1a',
  logo: null,
  includeAnswerKey: false,
} satisfies PdfConfig

interface OrientationOption {
  id: OrientationId
  label: string
}

interface OrientationGroups {
  base: OrientationOption[]
  diag: OrientationOption[]
  reverse: OrientationOption[]
}

export const ORIENTATION_GROUPS = {
  base: [
    { id: 'H', label: 'Horizontal →' },
    { id: 'V', label: 'Vertical ↓' },
  ],
  diag: [
    { id: 'D1', label: 'Diagonal ↘' },
    { id: 'D2', label: 'Diagonal ↙' },
  ],
  reverse: [
    { id: 'Hr', label: 'Horizontal ←' },
    { id: 'Vr', label: 'Vertical ↑' },
    { id: 'D1r', label: 'Diagonal ↖' },
    { id: 'D2r', label: 'Diagonal ↗' },
  ],
} satisfies OrientationGroups

interface DifficultyPreset {
  gridSize: number
  orientations: OrientationId[]
}

export const DIFFICULTY_PRESETS = {
  easy: { gridSize: 12, orientations: ['H', 'V'] },
  medium: { gridSize: 15, orientations: ['H', 'V', 'D1', 'Hr'] },
  hard: {
    gridSize: 20,
    orientations: ['H', 'V', 'D1', 'D2', 'Hr', 'Vr', 'D1r', 'D2r'],
  },
} satisfies Record<Difficulty, DifficultyPreset>

interface PdfFont {
  label: string
  css: string
}

export const PDF_FONTS = {
  geist: { label: 'Geist (sans)', css: "'Geist', system-ui, sans-serif" },
  serif: { label: 'IBM Plex Serif', css: "'IBM Plex Serif', Georgia, serif" },
  display: { label: 'Fraunces (display)', css: "'Fraunces', Georgia, serif" },
  mono: { label: 'JetBrains Mono', css: "'JetBrains Mono', monospace" },
} satisfies Record<string, PdfFont>

export function rid(): string {
  return Math.random().toString(36).slice(2, 9)
}
