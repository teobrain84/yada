# Yada Factory — Motore Preventivi AI

> Crea preventivi professionali in pochi minuti. Con AI. Senza fuffa.

---

## 📋 Cos'è questo progetto

Una web app SaaS per creare preventivi modulari. Scegli i pacchetti, configura le variabili, e ottieni un PDF elegante pronto da inviare al cliente. L'AI (Claude) aiuta a scrivere i testi — i prezzi vengono sempre e solo dal tuo listino.

---

## 🚀 Setup in 5 passi

### Prerequisiti (da installare una volta sola)
- **Node.js** versione 18 o superiore → [nodejs.org](https://nodejs.org)
- Un database **PostgreSQL** gratuito → consigliamo [neon.tech](https://neon.tech) (gratis, pronto in 2 minuti)
- Una API key **Anthropic (Claude)** → [console.anthropic.com](https://console.anthropic.com)

---

### Passo 1 — Installa le dipendenze

Apri il terminale nella cartella del progetto e digita:

```bash
npm install
```

Attendi qualche minuto. Scarica tutto ciò che serve.

---

### Passo 2 — Configura le variabili d'ambiente

Copia il file `.env.example` e rinominalo `.env`:

```bash
cp .env.example .env
```

Poi apri `.env` con un editor di testo e compila:

```
DATABASE_URL="...il tuo URL Postgres da neon.tech..."
NEXTAUTH_SECRET="...una stringa casuale lunga..."
ANTHROPIC_API_KEY="sk-ant-..."
```

**Come ottenere `NEXTAUTH_SECRET`**: apri il terminale e digita:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```
Copia l'output e incollalo.

---

### Passo 3 — Crea il database

```bash
npm run db:push
```

Questo crea tutte le tabelle nel database. Ci vogliono 10-20 secondi.

---

### Passo 4 — Inserisci i dati di esempio

```bash
npm run db:seed
```

Crea automaticamente: servizi, pacchetti, clausole legali, clienti demo e due utenti:

| Ruolo | Email | Password |
|-------|-------|----------|
| Admin | admin@yadafactory.it | admin1234 |
| Sales | giulia@yadafactory.it | sales1234 |

---

### Passo 5 — Avvia l'applicazione

```bash
npm run dev
```

Apri il browser su **http://localhost:3000** e accedi.

---

## 🌐 Deploy online (Vercel)

Per rendere l'app accessibile da internet:

1. Crea un account su [vercel.com](https://vercel.com) (gratis)
2. Installa Vercel CLI: `npm i -g vercel`
3. Nella cartella del progetto: `vercel`
4. Aggiungi le variabili d'ambiente nel pannello Vercel → Settings → Environment Variables
5. Fatto. Avrai un URL tipo `https://yada-preventivi.vercel.app`

---

## 🏗️ Struttura dell'applicazione

```
/app               → Pagine e API
  /(auth)          → Login
  /(dashboard)     → Dashboard, Preventivi, Clienti, Admin
  /api             → Endpoints REST

/components        → Componenti UI
  /yada            → Componenti branded (card, badge, stepper...)
  /forms           → Step del wizard
  /layout          → Sidebar, header

/lib               → Logica core
  pricing-engine   → Calcolo prezzi (DETERMINISTICO)
  ai-client        → Integrazione Claude
  pdf-generator    → Generazione PDF
  auth             → Autenticazione

/prisma
  schema.prisma    → Schema database
  seed.ts          → Dati di partenza
```

---

## 👥 Ruoli utente

| Ruolo | Cosa può fare |
|-------|---------------|
| **Admin** | Tutto: listino, pacchetti, template, utenti, impostazioni |
| **Sales** | Crea preventivi, gestisce clienti, esporta PDF |
| **Viewer** | Solo lettura |

---

## 🤖 Come funziona l'AI

L'AI (Claude di Anthropic) aiuta **solo con i testi**:
- Genera il testo introduttivo personalizzato
- Scrive lo scope of work
- Descrive la timeline del progetto
- Suggerisce quali pacchetti usare in base all'obiettivo

**I prezzi vengono sempre e solo dal tuo listino.** L'AI non inventa numeri.

---

## 📄 Esportazione PDF

Il PDF viene generato in stile "Yada": dark cover, tipografia Syne/DM Sans, accenti lime, layout editoriale. Include:
- Cover con nome cliente e totale
- Testo introduttivo
- Scope of work
- Dettaglio servizi con prezzi
- Riepilogo economico con breakdown IVA
- Timeline
- Clausole legali
- Spazi per le firme

---

## 🛠️ Comandi utili

```bash
npm run dev          # Avvia in sviluppo
npm run build        # Build per produzione
npm run db:push      # Sincronizza schema DB
npm run db:seed      # Inserisci dati esempio
npm run db:studio    # Apri interfaccia visuale DB
```

---

## ❓ Problemi comuni

**"Cannot connect to database"**  
→ Controlla che `DATABASE_URL` nel file `.env` sia corretto e che il database sia attivo su neon.tech

**"AI not working"**  
→ Verifica che `ANTHROPIC_API_KEY` sia valida e che il tuo account Anthropic abbia credito

**"PDF generation failed"**  
→ Puppeteer richiede alcune librerie di sistema. Su Linux: `apt-get install -y chromium-browser`

**La app si avvia ma mostra pagina bianca**  
→ Assicurati di aver fatto `npm run db:seed` per avere i dati iniziali

---

*Yada Factory — Niente fuffa, solo cose che funzionano.*
