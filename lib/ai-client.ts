/**
 * Yada Factory — AI Client (Claude/Anthropic)
 * L'AI assiste sui CONTENUTI. Non tocca i prezzi.
 */

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = "claude-opus-4-6";

// ============================================================
// SYSTEM PROMPT BASE
// ============================================================
const SYSTEM_PROMPT = `Sei l'assistente AI di Yada Factory, un'agenzia creativa italiana.
Il tuo ruolo è SOLO quello di aiutare a creare contenuti testuali per preventivi: 
descrizioni, scope of work, timeline, testi introduttivi.

REGOLE FONDAMENTALI (non negoziabili):
1. Non inventare mai prezzi. I prezzi vengono dal listino, non da te.
2. Non inventare mai leggi, norme fiscali o clausole legali.
3. Se mancano informazioni essenziali, indica quali campi mancano invece di inventare.
4. Rispondi SEMPRE e SOLO in JSON valido secondo lo schema richiesto.
5. Usa un tono professionale ma umano, diretto, senza fuffa.
6. L'italiano è la lingua di default. Se richiesto, produci anche EN/FR.
7. Non superare i limiti di token richiesti per ogni campo.

TONO YADA: professionale, concreto, zero cliché ("innovativo", "all'avanguardia", "sinergico").
Dì le cose come stanno. Con un tocco di umanità.`;

// ============================================================
// SCHEMA OUTPUT AI (Zod)
// ============================================================

export const PackageSuggestionSchema = z.object({
  reasoning: z.string().max(500),
  suggestions: z.array(
    z.object({
      tier: z.enum(["basic", "standard", "premium"]),
      title: z.string().max(80),
      rationale: z.string().max(300),
      recommendedPackageIds: z.array(z.string()),
      recommendedAddonIds: z.array(z.string()).optional(),
      missingInfo: z.array(z.string()).optional(),
    })
  ).min(1).max(3),
  warnings: z.array(z.string()).optional(),
});

export type PackageSuggestion = z.infer<typeof PackageSuggestionSchema>;

export const QuoteTextsSchema = z.object({
  introText: z.string().max(1200),
  scopeOfWork: z.string().max(2000),
  timelineText: z.string().max(1000),
  deliverableHighlights: z.array(
    z.object({
      name: z.string().max(80),
      description: z.string().max(300),
    })
  ).max(10),
  missingInfo: z.array(z.string()).optional(),
});

export type QuoteTexts = z.infer<typeof QuoteTextsSchema>;

export const TimelineSuggestionSchema = z.object({
  totalWeeks: z.number().int().positive(),
  phases: z.array(
    z.object({
      name: z.string().max(80),
      description: z.string().max(200),
      durationDays: z.number().int().positive(),
      dependencies: z.array(z.string()).optional(),
    })
  ).min(1),
  notes: z.string().max(400).optional(),
});

export type TimelineSuggestion = z.infer<typeof TimelineSuggestionSchema>;

// ============================================================
// PROMPT TEMPLATES
// ============================================================

function buildPackageSuggestionPrompt(params: {
  objective: string;
  target: string;
  markets: string[];
  budget?: string;
  deadline?: string;
  availablePackages: Array<{ id: string; name: string; category: string; description?: string }>;
  availableAddons: Array<{ id: string; name: string; category: string }>;
}): string {
  return `Analizza il seguente brief cliente e suggerisci 2-3 configurazioni di pacchetto (basic/standard/premium).
USA SOLO i pacchetti e addon elencati. Non inventare altri servizi.

BRIEF CLIENTE:
- Obiettivo: ${params.objective}
- Target: ${params.target}
- Mercati: ${params.markets.join(", ")}
- Budget indicativo: ${params.budget || "non specificato"}
- Deadline: ${params.deadline || "non specificata"}

PACCHETTI DISPONIBILI:
${params.availablePackages.map(p => `- ID: ${p.id} | ${p.name} (${p.category})${p.description ? `: ${p.description}` : ""}`).join("\n")}

ADDON DISPONIBILI:
${params.availableAddons.map(a => `- ID: ${a.id} | ${a.name} (${a.category})`).join("\n")}

Rispondi SOLO con JSON valido secondo questo schema:
{
  "reasoning": "string (max 500 char) - il tuo ragionamento",
  "suggestions": [
    {
      "tier": "basic" | "standard" | "premium",
      "title": "string - titolo della proposta",
      "rationale": "string (max 300 char) - perché questa combo",
      "recommendedPackageIds": ["id1", "id2"],
      "recommendedAddonIds": ["id3"],
      "missingInfo": ["cosa manca per consigliare meglio"]
    }
  ],
  "warnings": ["eventuali avvertimenti"]
}`;
}

function buildQuoteTextsPrompt(params: {
  clientName: string;
  projectObjective: string;
  target: string;
  markets: string[];
  selectedPackages: Array<{ name: string; description?: string }>;
  selectedAddons: Array<{ name: string }>;
  deliverables: string[];
  estimatedWeeks?: number;
  language?: "IT" | "EN" | "FR";
}): string {
  const lang = params.language || "IT";
  const langInstruction =
    lang === "IT" ? "Scrivi in italiano." :
    lang === "EN" ? "Write in English." :
    "Écris en français.";

  return `${langInstruction}
Sei un copywriter senior. Scrivi i testi per il preventivo di Yada Factory.
Tono: professionale, diretto, caldo. Zero cliché marketing.

DATI PROGETTO:
- Cliente: ${params.clientName}
- Obiettivo: ${params.projectObjective}
- Target: ${params.target}
- Mercati: ${params.markets.join(", ")}
- Pacchetti selezionati: ${params.selectedPackages.map(p => p.name).join(", ")}
- Addon: ${params.selectedAddons.map(a => a.name).join(", ") || "nessuno"}
- Deliverable principali: ${params.deliverables.join(", ")}
- Durata stimata: ${params.estimatedWeeks ? `${params.estimatedWeeks} settimane` : "da definire"}

Produci SOLO JSON valido:
{
  "introText": "string (max 1200 char) - testo introduttivo personalizzato per il cliente",
  "scopeOfWork": "string (max 2000 char) - scope of work dettagliato con cosa è incluso e cosa no",
  "timelineText": "string (max 1000 char) - descrizione narrativa della timeline e processo di lavoro",
  "deliverableHighlights": [
    { "name": "nome deliverable", "description": "descrizione benefit-oriented (max 300 char)" }
  ],
  "missingInfo": ["lista campi che migliorerebbero i testi se forniti"]
}`;
}

function buildTimelinePrompt(params: {
  selectedPackages: Array<{ name: string; estimatedDays?: number }>;
  selectedAddons: Array<{ name: string; estimatedDays?: number }>;
  complexity: "low" | "medium" | "high";
  hasUrgency: boolean;
}): string {
  return `Genera una timeline di progetto realistica per questi deliverable.

DELIVERABLE:
${params.selectedPackages.map(p => `- ${p.name} (${p.estimatedDays || "?"} gg stimati)`).join("\n")}
${params.selectedAddons.map(a => `- ${a.name} (${a.estimatedDays || "?"} gg stimati)`).join("\n")}

Complessità: ${params.complexity}
Urgenza: ${params.hasUrgency ? "sì" : "no"}

Nota: includi sempre fasi di: kickoff/brief, produzione, revisioni, approvazione finale, consegna.

Rispondi SOLO con JSON:
{
  "totalWeeks": number,
  "phases": [
    {
      "name": "nome fase",
      "description": "cosa succede (max 200 char)",
      "durationDays": number,
      "dependencies": ["nome fase precedente"]
    }
  ],
  "notes": "string (max 400 char) - note e avvertimenti sulla timeline"
}`;
}

// ============================================================
// FUNZIONI PUBBLICHE
// ============================================================

async function callClaude<T>(
  userPrompt: string,
  schema: z.ZodType<T>,
  maxTokens = 2000
): Promise<{ data: T; rawJson: string }> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("AI non ha restituito testo");
  }

  const rawText = textBlock.text.trim();

  // Estrai JSON (potrebbe essere avvolto in ```json...```)
  const jsonMatch = rawText.match(/```json\s*([\s\S]*?)\s*```/) ||
    rawText.match(/(\{[\s\S]*\})/);

  const jsonStr = jsonMatch ? jsonMatch[1] : rawText;

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new Error(`AI ha restituito JSON non valido: ${jsonStr.slice(0, 200)}`);
  }

  const validated = schema.safeParse(parsed);
  if (!validated.success) {
    throw new Error(
      `Output AI non valido: ${validated.error.issues.map((i) => i.message).join(", ")}`
    );
  }

  return { data: validated.data, rawJson: jsonStr };
}

export async function suggestPackages(
  params: Parameters<typeof buildPackageSuggestionPrompt>[0]
): Promise<PackageSuggestion> {
  const prompt = buildPackageSuggestionPrompt(params);
  const { data } = await callClaude(prompt, PackageSuggestionSchema, 1500);
  return data;
}

export async function generateQuoteTexts(
  params: Parameters<typeof buildQuoteTextsPrompt>[0]
): Promise<QuoteTexts> {
  const prompt = buildQuoteTextsPrompt(params);
  const { data } = await callClaude(prompt, QuoteTextsSchema, 2500);
  return data;
}

export async function generateTimeline(
  params: Parameters<typeof buildTimelinePrompt>[0]
): Promise<TimelineSuggestion> {
  const prompt = buildTimelinePrompt(params);
  const { data } = await callClaude(prompt, TimelineSuggestionSchema, 1000);
  return data;
}
