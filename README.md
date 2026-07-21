# Assistente ADI SO.RE.SA.

Chatbot guida per la piattaforma SO.RE.SA. ADI (Assistenza Domiciliare Integrata). Risponde in italiano a domande di medici, infermieri, coordinatori ASL e personale amministrativo su come usare la piattaforma: accesso, attivazione di un percorso ADI, Piano Assistenziale Individuale (PAI), ruoli, registrazione accessi, documenti, chiusura del percorso, assistenza tecnica e reportistica.

## Tecnologie

- [TanStack Start](https://tanstack.com/start) (React 19 + TanStack Router)
- [TanStack AI](https://tanstack.com/ai) con supporto multi-provider (Anthropic, OpenAI, Gemini, Ollama)
- Tailwind CSS 4
- Vite 7
- TypeScript (strict mode)
- Netlify (hosting + AI Gateway)

## Come funziona

Le risposte del bot si basano su una base di conoscenza statica definita in `src/lib/adi-knowledge.ts`, interrogata tramite lo strumento `searchAdiKnowledge`. Il modello AI (selezionato in automatico in base alla chiave API disponibile) usa questo strumento per rispondere solo con informazioni presenti nella base di conoscenza.

## Sviluppo locale

```bash
npm install
npm run dev
```

L'app parte su `http://localhost:3000`.

Per usare un provider AI reale in locale, impostare una delle seguenti variabili d'ambiente prima di avviare il server:

```
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
GEMINI_API_KEY=...
```

Senza chiavi impostate, l'app prova a usare Ollama in locale (`mistral:7b`).

Su Netlify, le chiavi per Anthropic/OpenAI/Gemini vengono iniettate automaticamente da AI Gateway dopo il primo deploy in produzione, senza bisogno di configurazione manuale.

## Build

```bash
npm run build
```
