# AGENTS.md

This document provides an overview of the project structure for developers and AI agents working on this codebase.

## Project Overview

A conversational assistant that guides users through the SO.RE.SA. ADI (Assistenza Domiciliare Integrata) platform — answering questions in Italian about access, care-plan activation, roles, and daily platform operations. Built with TanStack Start and deployed on Netlify.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| AI | TanStack AI with multi-provider support (Anthropic, OpenAI, Gemini, Ollama) |
| Language | TypeScript 5.9 (strict mode) |
| Deployment | Netlify |

## Directory Structure

```
├── public
│   ├── favicon.ico
│   ├── tanstack-circle-logo.png
│   └── tanstack-word-logo-white.svg
├── src
│   ├── lib
│   │   ├── ai-hook.ts          # useAIChat hook: useChat with fetchServerSentEvents connection to /api/chat.
│   │   └── adi-knowledge.ts    # Knowledge base + searchAdiKnowledge tool covering ADI platform topics.
│   ├── routes
│   │   ├── __root.tsx          # Root layout: HTML shell (lang="it"), styles, TanStack Devtools.
│   │   ├── api.chat.ts         # POST handler for /api/chat: multi-provider AI with searchAdiKnowledge tool and SSE streaming.
│   │   └── index.tsx           # Home route: chat UI with messages list, input form, send/stop, Streamdown markdown rendering.
│   ├── router.tsx              # TanStack Router setup: creates router from generated routeTree with scroll restoration.
│   └── styles.css              # Global styles: Tailwind, highlight.js theme, custom scrollbar, prose/markdown styles for chat UI.
├── netlify.toml                # Netlify deployment config: build command (vite build), publish directory (dist/client).
├── package.json
├── tsconfig.json               # TypeScript config: @/* path alias for src/*.
└── vite.config.ts
```

## Key Concepts

### File-Based Routing (TanStack Router)

Routes are defined by files in `src/routes/`:

- `__root.tsx` - Root layout wrapping all pages
- `index.tsx` - Route for `/`
- `api.chat.ts` - Server API endpoint at `/api/chat`

### Knowledge base (`src/lib/adi-knowledge.ts`)

The assistant does not call an external ADI system. Answers come from a static, keyword-matched knowledge base (`KNOWLEDGE_BASE`) covering: accesso alla piattaforma, attivazione ADI, PAI, ruoli e permessi, registrazione accessi/prestazioni, documenti, chiusura/dimissione, assistenza tecnica, reportistica. To add a topic, append an entry with `id`, `topic`, `keywords`, and `answer` — no code changes needed elsewhere, the tool searches the array directly.

### AI Integration

Multi-provider fallback chain, selected server-side in `src/routes/api.chat.ts` based on which API key is present:

1. Anthropic Claude (`claude-haiku-4-5`) — preferred
2. OpenAI GPT-4o
3. Google Gemini
4. Ollama (local, requires a running Ollama instance)

**Tool available to the AI:** `searchAdiKnowledge` — searches the ADI knowledge base by keyword match and returns up to 3 relevant topics.

The system prompt (in `api.chat.ts`) instructs the model to answer in Italian, always query the knowledge base before answering platform questions, and avoid inventing procedures or contacts not present in the knowledge base.

## Environment Variables

For AI functionality, set one or more (Netlify AI Gateway injects Anthropic/OpenAI/Gemini keys automatically once the site has a production deploy — no manual configuration needed):

```
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
GEMINI_API_KEY=...
```

## Conventions

### TypeScript
- Strict mode enabled
- Import paths use `@/` alias for `src/*`
- Zod for tool input/output schemas

### Styling
- Tailwind CSS utility classes only, no component library

## Development Commands

```bash
npm run dev      # Start dev server (vite dev --port 3000)
npm run build    # Production build
```
