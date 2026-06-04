import { postJson } from './client'
import type { WordSearchRequest, WordSearchResponse } from '@/types/api'

export function postWordSearch(payload: WordSearchRequest): Promise<WordSearchResponse> {
  return postJson<WordSearchRequest, WordSearchResponse>('/api/wordsearch', payload)
}
