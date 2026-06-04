import { postJson } from './client'
import type { ChatRequest, ChatResponse } from '@/types/api'

export function postChat(payload: ChatRequest): Promise<ChatResponse> {
  return postJson<ChatRequest, ChatResponse>('/api/chat', payload)
}
