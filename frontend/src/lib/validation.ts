// Validación cliente ligera (solo para feedback de UX en el editor de palabras).
// La fuente de verdad es el backend (mirror de backend/app/generators/validation.py).
import type { Alphabet } from '@/types/api'

const ES_CHARS: Set<string> = new Set('ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÜÑ'.split(''))
const EN_CHARS: Set<string> = new Set('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''))

const MIN_LEN = 2
const MAX_LEN = 18

interface ValidateWordOptions {
  minLen?: number
  maxLen?: number
}

interface ValidationResult {
  ok: boolean
  error: string | null
}

// Normaliza: mayúsculas y recorte; en EN elimina tildes (NFD sin marcas).
export function normalizeWord(word: string, alphabet: Alphabet): string {
  let w = (word || '').trim().toUpperCase()
  if (alphabet === 'EN') {
    w = w.normalize('NFD').replace(/\p{Mn}/gu, '')
  }
  return w
}

// Devuelve { ok, error } con el error en español o null.
export function validateWord(
  word: string,
  alphabet: Alphabet,
  { minLen = MIN_LEN, maxLen = MAX_LEN }: ValidateWordOptions = {},
): ValidationResult {
  const w = normalizeWord(word, alphabet)
  if (!w) return { ok: false, error: 'Vacía' }
  if (w.length < minLen) return { ok: false, error: `Muy corta (mín. ${minLen} letras)` }
  if (w.length > maxLen) return { ok: false, error: `Muy larga (máx. ${maxLen} letras)` }
  const allowed = alphabet === 'ES' ? ES_CHARS : EN_CHARS
  for (const ch of w) {
    if (!allowed.has(ch)) return { ok: false, error: 'Caracteres no permitidos' }
  }
  return { ok: true, error: null }
}
