import { postJson } from './client'
import type { CrosswordRequest, CrosswordResponse } from '@/types/api'

export function postCrossword(payload: CrosswordRequest): Promise<CrosswordResponse> {
  return postJson<CrosswordRequest, CrosswordResponse>('/api/crossword', payload)
}
