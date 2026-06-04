import { useEffect, useRef, useState } from 'react'
import { postChat } from '@/api/chat'
import { ApiError } from '@/api/client'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Icons } from '@/components/Icons'
import type { ActivityResponse, ChatMessage } from '@/types/api'

interface ChatPanelProps {
  onActivity: (res: ActivityResponse) => void
}

const WELCOME: ChatMessage = {
  role: 'assistant',
  content:
    'Hola. Soy tu asistente para crear sopas de letras y crucigramas. ' +
    'Dime el tema o las palabras y prepararé la actividad.',
}

export const ChatPanel = ({ onActivity }: ChatPanelProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, loading])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return

    const next: ChatMessage[] = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setError(null)
    setLoading(true)
    try {
      const res = await postChat({ messages: next })
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }])
      if (res.activity) onActivity(res.activity)
    } catch (e: unknown) {
      const message =
        e instanceof ApiError
          ? e.message
          : e instanceof Error && e.message
            ? e.message
            : 'Error de red al contactar con el asistente.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void send()
    }
  }

  return (
    <Card className="flex flex-col h-[640px] max-h-[calc(100vh-160px)]">
      <CardHeader>
        <CardTitle>
          <span className="inline-flex items-center gap-2">
            <Icons.Sparkle size={16} className="text-ink" />
            Asistente
          </span>
        </CardTitle>
      </CardHeader>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 pb-2 space-y-3"
        role="log"
        aria-live="polite"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}
          >
            <div
              className={cn(
                'max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap break-words',
                m.role === 'user'
                  ? 'bg-ink text-white dark:text-slate-900'
                  : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100',
              )}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Icons.Loader size={14} className="animate-spin" />
              Pensando…
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-start">
            <div className="inline-flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
              <Icons.AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          </div>
        )}
      </div>

      <CardContent className="border-t border-slate-200/90 dark:border-slate-800 pt-3">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Escribe tu petición… (p. ej. «una sopa de letras de animales»)"
            rows={2}
            className="min-h-[44px] resize-none flex-1"
            disabled={loading}
            aria-label="Mensaje para el asistente"
          />
          <Button
            type="button"
            onClick={() => void send()}
            disabled={loading || input.trim().length === 0}
            aria-label="Enviar mensaje"
          >
            {loading ? <Icons.Loader size={16} className="animate-spin" /> : 'Enviar'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
