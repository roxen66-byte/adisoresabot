import { toolDefinition } from '@tanstack/ai'
import { z } from 'zod'

interface KnowledgeEntry {
  id: string
  topic: string
  keywords: Array<string>
  answer: string
}

// Knowledge base covering common questions about the SO.RE.SA. ADI
// (Assistenza Domiciliare Integrata) platform: access, roles, care plans,
// and support channels.
const KNOWLEDGE_BASE: Array<KnowledgeEntry> = [
  {
    id: 'accesso',
    topic: 'Accesso alla piattaforma',
    keywords: ['accesso', 'login', 'accedere', 'credenziali', 'spid', 'cie', 'entrare'],
    answer:
      "Per accedere alla piattaforma SO.RE.SA. ADI e' necessario autenticarsi tramite SPID, CIE o le credenziali fornite dall'ASL di competenza. Al primo accesso il sistema richiede di completare il profilo con qualifica professionale (MMG, infermiere, medico specialista, coordinatore) e la struttura/ASL di appartenenza. Se le credenziali non vengono riconosciute, contattare il referente ASL o l'assistenza tecnica della piattaforma.",
  },
  {
    id: 'attivazione-adi',
    topic: "Attivazione di un percorso ADI",
    keywords: ['attivazione', 'richiesta', 'nuovo paziente', 'presa in carico', 'avvio'],
    answer:
      "La richiesta di attivazione ADI viene inserita dal medico proponente (MMG o medico ospedaliero) tramite l'apposita sezione 'Nuova richiesta'. Vanno indicati i dati anagrafici dell'assistito, la diagnosi, il livello di intensita' assistenziale proposto (base, primo, secondo o terzo livello) e gli eventuali bisogni sanitari e sociali. La richiesta viene poi valutata dall'Unita' di Valutazione Multidimensionale (UVM) della ASL, che approva, modifica o respinge la proposta.",
  },
  {
    id: 'pai',
    topic: 'Piano Assistenziale Individuale (PAI)',
    keywords: ['pai', 'piano assistenziale', 'piano di cura', 'obiettivi assistenziali'],
    answer:
      "Il PAI (Piano Assistenziale Individuale) si crea e aggiorna dalla scheda paziente, sezione 'Piano di assistenza'. Il piano definisce le figure professionali coinvolte, la frequenza degli accessi, gli obiettivi assistenziali e la durata prevista del percorso. Ogni modifica al PAI richiede la firma digitale del responsabile clinico e genera una nuova versione tracciata, consultabile nello storico.",
  },
  {
    id: 'ruoli',
    topic: 'Ruoli e permessi',
    keywords: ['ruolo', 'permessi', 'profilo', 'coordinatore', 'infermiere', 'mmg', 'operatore'],
    answer:
      "La piattaforma prevede profili distinti: Medico di Medicina Generale (inserisce e propone richieste), Infermiere/Operatore socio-sanitario (registra gli accessi e le prestazioni erogate), Coordinatore ASL (gestisce l'UVM, approva i PAI e assegna le equipe) e Amministrativo (gestisce anagrafiche e reportistica). Ogni profilo vede solo le funzioni e i pazienti di propria competenza.",
  },
  {
    id: 'accessi-prestazioni',
    topic: 'Registrazione accessi e prestazioni',
    keywords: ['accesso domiciliare', 'prestazione', 'diario clinico', 'registrare visita', 'verbale'],
    answer:
      "Ogni accesso domiciliare va registrato nella scheda paziente tramite 'Nuovo accesso', indicando data, operatore, prestazioni erogate e note cliniche nel diario. La registrazione e' obbligatoria entro 24 ore dall'accesso ed e' alla base della rendicontazione mensile inviata alla ASL.",
  },
  {
    id: 'documentazione',
    topic: 'Documenti e allegati',
    keywords: ['documento', 'allegato', 'referto', 'caricare file', 'upload'],
    answer:
      "Referti, verbali UVM e altra documentazione clinica si caricano dalla scheda paziente, sezione 'Documenti'. Sono supportati i formati PDF e immagini JPG/PNG fino a 10 MB per file. I documenti restano visibili a tutti gli operatori autorizzati sul caso.",
  },
  {
    id: 'chiusura-dimissione',
    topic: 'Chiusura o dimissione dal percorso ADI',
    keywords: ['chiusura', 'dimissione', 'fine percorso', 'decesso', 'sospensione'],
    answer:
      "La chiusura del percorso ADI si effettua dalla scheda paziente selezionando 'Dimissione/Chiusura' e indicando il motivo (obiettivi raggiunti, ricovero, decesso, rinuncia). L'operazione richiede la validazione del coordinatore ASL e archivia automaticamente il fascicolo mantenendolo consultabile in sola lettura.",
  },
  {
    id: 'assistenza',
    topic: 'Assistenza tecnica',
    keywords: ['assistenza', 'supporto', 'problema tecnico', 'contatti', 'help desk', 'errore'],
    answer:
      "Per problemi tecnici sulla piattaforma (accesso, errori di sistema, blocchi nell'inserimento dati) e' disponibile l'help desk SO.RE.SA., contattabile tramite il modulo 'Assistenza' presente nel menu principale o via email dedicata indicata nella sezione contatti del portale. Prima di contattare il supporto, verificare la connessione internet e provare ad aggiornare la pagina.",
  },
  {
    id: 'reportistica',
    topic: 'Reportistica e rendicontazione',
    keywords: ['report', 'rendicontazione', 'statistiche', 'export', 'flussi'],
    answer:
      "La sezione 'Report' consente di esportare i dati relativi a pazienti in carico, accessi effettuati e ore di assistenza erogate, filtrabili per periodo, ASL e livello di intensita'. I dati alimentano anche i flussi ministeriali (flusso FAR/SIAD) inviati periodicamente dalla ASL.",
  },
]

export const searchAdiKnowledgeToolDef = toolDefinition({
  name: 'searchAdiKnowledge',
  description:
    "Cerca nella base di conoscenza della piattaforma SO.RE.SA. ADI (Assistenza Domiciliare Integrata) informazioni su accesso, attivazione, PAI, ruoli, registrazione accessi, documenti, chiusura percorso, assistenza tecnica e reportistica.",
  inputSchema: z.object({
    query: z.string().describe('Argomento o domanda dell\'utente in italiano'),
  }),
  outputSchema: z.object({
    matches: z.array(
      z.object({
        topic: z.string(),
        answer: z.string(),
      }),
    ),
  }),
})

export const searchAdiKnowledge = searchAdiKnowledgeToolDef.server(({ query }) => {
  const normalized = query.toLowerCase()

  const scored = KNOWLEDGE_BASE.map((entry) => {
    const score = entry.keywords.reduce(
      (acc, keyword) => (normalized.includes(keyword) ? acc + 1 : acc),
      0,
    )
    return { entry, score }
  })

  const matches = scored
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ entry }) => ({ topic: entry.topic, answer: entry.answer }))

  if (matches.length === 0) {
    return {
      matches: KNOWLEDGE_BASE.slice(0, 0).map((entry) => ({
        topic: entry.topic,
        answer: entry.answer,
      })),
    }
  }

  return { matches }
})

export const ADI_TOPICS = KNOWLEDGE_BASE.map((entry) => entry.topic)
