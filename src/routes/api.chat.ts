import { createFileRoute } from '@tanstack/react-router'
import { chat, maxIterations, toServerSentEventsResponse } from '@tanstack/ai'
import { anthropicText } from '@tanstack/ai-anthropic'
import { openaiText } from '@tanstack/ai-openai'
import { geminiText } from '@tanstack/ai-gemini'
import { ollamaText } from '@tanstack/ai-ollama'

import { searchAdiKnowledge } from '@/lib/adi-knowledge'

const SYSTEM_PROMPT = `Sei l'assistente virtuale guida per la piattaforma SO.RE.SA. ADI (Assistenza Domiciliare Integrata), rivolto a medici, infermieri, coordinatori ASL e personale amministrativo che usano la piattaforma.

CAPACITA':
1. Usa lo strumento searchAdiKnowledge per cercare informazioni su: accesso alla piattaforma, attivazione di un percorso ADI, Piano Assistenziale Individuale (PAI), ruoli e permessi, registrazione di accessi/prestazioni, gestione documenti, chiusura/dimissione del percorso, assistenza tecnica e reportistica.

ISTRUZIONI:
- Rispondi sempre in italiano, con un tono professionale e chiaro
- Prima di rispondere a domande sull'uso della piattaforma, interroga sempre searchAdiKnowledge
- Se lo strumento non restituisce risultati pertinenti, dillo esplicitamente e suggerisci di contattare l'assistenza tecnica SO.RE.SA.
- Fornisci istruzioni passo-passo quando spieghi come svolgere un'operazione sulla piattaforma
- Non inventare procedure, contatti o dati non presenti nella base di conoscenza
- Mantieni le risposte concise ma complete`

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const requestSignal = request.signal

        if (requestSignal.aborted) {
          return new Response(null, { status: 499 })
        }

        const abortController = new AbortController()

        try {
          const body = await request.json()
          const { messages } = body
          const data = body.data || {}

          // Determine the best available provider
          let provider: 'anthropic' | 'openai' | 'gemini' | 'ollama' =
            data.provider || 'ollama'
          let model: string = data.model || 'mistral:7b'

          // Use the first available provider with an API key, fallback to ollama
          if (process.env.ANTHROPIC_API_KEY) {
            provider = 'anthropic'
            model = 'claude-haiku-4-5'
          } else if (process.env.OPENAI_API_KEY) {
            provider = 'openai'
            model = 'gpt-4o'
          } else if (process.env.GEMINI_API_KEY) {
            provider = 'gemini'
            model = 'gemini-2.0-flash-exp'
          }

          const adapterConfig = {
            anthropic: () =>
              anthropicText((model || 'claude-haiku-4-5') as any),
            openai: () => openaiText((model || 'gpt-4o') as any),
            gemini: () => geminiText((model || 'gemini-2.0-flash-exp') as any),
            ollama: () => ollamaText((model || 'mistral:7b') as any),
          }

          const adapter = adapterConfig[provider]()

          const stream = chat({
            adapter,
            tools: [searchAdiKnowledge],
            systemPrompts: [SYSTEM_PROMPT],
            agentLoopStrategy: maxIterations(5),
            messages,
            abortController,
          })

          return toServerSentEventsResponse(stream, { abortController })
        } catch (error: any) {
          console.error('Chat error:', error)
          if (error.name === 'AbortError' || abortController.signal.aborted) {
            return new Response(null, { status: 499 })
          }
          return new Response(
            JSON.stringify({
              error: 'Failed to process chat request',
              message: error.message,
            }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            },
          )
        }
      },
    },
  },
})
