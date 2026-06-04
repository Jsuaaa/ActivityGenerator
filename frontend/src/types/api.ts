export type Alphabet = 'ES' | 'EN'

export type OrientationId =
  | 'H'
  | 'V'
  | 'D1'
  | 'D2'
  | 'Hr'
  | 'Vr'
  | 'D1r'
  | 'D2r'

export interface WordSearchRequest {
  words: string[]
  size: number
  orientations: OrientationId[]
  alphabet: Alphabet
  seed?: number
}

export interface WSPlacement {
  word: string
  row: number
  col: number
  dx: number
  dy: number
  dir_id: string
  path: number[][]
}

export interface PlacementError {
  word?: string | null
  reason: string
}

export interface WordSearchResponse {
  ok: boolean
  kind: 'wordsearch'
  size: number
  grid: string[][]
  placements: WSPlacement[]
  errors: PlacementError[]
  seed?: number
}

export interface CrosswordEntry {
  word: string
  clue: string
}

export interface CrosswordRequest {
  entries: CrosswordEntry[]
  size: number
  alphabet: Alphabet
  seed?: number
  retries?: number
}

export interface CWPlacement {
  word: string
  clue: string
  row: number
  col: number
  dir: 'H' | 'V'
  number: number
}

export interface CrosswordResponse {
  ok: boolean
  kind: 'crossword'
  size: { rows: number; cols: number }
  grid: (string | null)[][]
  placements: CWPlacement[]
  errors: PlacementError[]
  seed?: number
}

export type ActivityResponse = WordSearchResponse | CrosswordResponse

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
  role: ChatRole
  content: string
}

export interface ChatRequest {
  messages: ChatMessage[]
}

// `activity` espeja `ChatActivity | None` del backend: la unión discriminada por
// `kind` (WordSearchResponse | CrosswordResponse) es exactamente ActivityResponse.
export interface ChatResponse {
  reply: string
  activity: ActivityResponse | null
}
