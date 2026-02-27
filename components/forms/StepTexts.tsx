"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Loader2, RotateCcw } from "lucide-react";
import type { QuoteFormData } from "@/app/(dashboard)/quotes/new/page";

interface Props {
  data: QuoteFormData;
  onUpdate: (updates: Partial<QuoteFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepTexts({ data, onUpdate, onNext, onBack }: Props) {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAIGenerate = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/generate-texts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: data.clientData?.companyName || "",
          projectObjective: data.projectObjective,
          target: data.projectTarget,
          markets: data.projectMarkets,
          selectedPackageIds: data.selectedPackageIds,
          language: "IT",
        }),
      });

      if (!res.ok) throw new Error("Errore generazione testi");
      const result = await res.json();

      onUpdate({
        introText: result.introText || data.introText,
        scopeOfWork: result.scopeOfWork || data.scopeOfWork,
        timelineText: result.timelineText || data.timelineText,
      });
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "L'AI si è presa una pausa. Riprova."
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="yada-card p-6 animate-fade-in">
      <div className="flex items-start justify-between mb-1">
        <h2 className="font-display font-bold text-xl text-yada-obsidian">
          Testi del preventivo
        </h2>
        <button
          onClick={handleAIGenerate}
          disabled={aiLoading || !data.projectObjective}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-yada-obsidian text-yada-lime rounded-lg hover:bg-yada-ink transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {aiLoading ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <Sparkles size={11} />
          )}
          {aiLoading ? "Generando…" : "Genera tutti con AI"}
        </button>
      </div>
      <p className="text-sm text-gray-400 mb-6">
        Scrivi tu, lascia fare all'AI, o combina le due cose. Modifica liberamente.
      </p>

      {aiError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center gap-2">
          <span>{aiError}</span>
          <button onClick={() => setAiError(null)} className="ml-auto">
            <RotateCcw size={12} />
          </button>
        </div>
      )}

      <div className="space-y-5">
        {/* Intro */}
        <TextArea
          label="Testo introduttivo"
          description="Personalizzato per il cliente. Tono: professionale ma umano."
          value={data.introText}
          onChange={(v) => onUpdate({ introText: v })}
          placeholder="Cara [Nome], grazie per aver scelto Yada Factory…"
          rows={4}
          hasAi={true}
          onAiGenerate={handleAIGenerate}
          isAiLoading={aiLoading}
        />

        {/* Scope of Work */}
        <TextArea
          label="Scope of Work"
          description="Cosa è incluso, cosa non lo è. Chiarezza salva discussioni."
          value={data.scopeOfWork}
          onChange={(v) => onUpdate({ scopeOfWork: v })}
          placeholder="Nell'ambito di questa proposta sono inclusi…"
          rows={5}
          hasAi={true}
          onAiGenerate={handleAIGenerate}
          isAiLoading={aiLoading}
        />

        {/* Timeline */}
        <TextArea
          label="Timeline e processo"
          description="Come si svolge il lavoro, quanto dura, quali sono le milestone."
          value={data.timelineText}
          onChange={(v) => onUpdate({ timelineText: v })}
          placeholder="Il progetto si sviluppa in X settimane suddivise in…"
          rows={4}
          hasAi={true}
          onAiGenerate={handleAIGenerate}
          isAiLoading={aiLoading}
        />

        {/* Note */}
        <TextArea
          label="Note aggiuntive (visibili al cliente)"
          value={data.notes}
          onChange={(v) => onUpdate({ notes: v })}
          placeholder="Eventuali specifiche aggiuntive, avvertenze, requisiti del cliente…"
          rows={3}
        />

        {/* Note interne */}
        <TextArea
          label="Note interne (non appaiono nel PDF)"
          value={data.internalNotes}
          onChange={(v) => onUpdate({ internalNotes: v })}
          placeholder="Contesto interno, margini, accordi verbali…"
          rows={2}
          isInternal
        />
      </div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <button onClick={onBack} className="btn-ghost flex items-center gap-1.5">
          <ChevronLeft size={15} />
          Indietro
        </button>
        <button onClick={onNext} className="btn-lime flex items-center gap-2">
          Avanti — Anteprima
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function TextArea({
  label,
  description,
  value,
  onChange,
  placeholder,
  rows = 3,
  hasAi,
  onAiGenerate,
  isAiLoading,
  isInternal,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  hasAi?: boolean;
  onAiGenerate?: () => void;
  isAiLoading?: boolean;
  isInternal?: boolean;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <label
          className={`text-xs font-semibold ${isInternal ? "text-amber-600" : "text-gray-600"}`}
        >
          {label}
          {isInternal && (
            <span className="ml-1.5 text-[9px] bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded-full font-normal">
              solo interno
            </span>
          )}
        </label>
        <span className="text-[11px] text-gray-400">{value.length} caratteri</span>
      </div>
      {description && <p className="text-[11px] text-gray-400 mb-1.5">{description}</p>}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all resize-none ${
            isInternal
              ? "border-amber-200 bg-amber-50/30"
              : "border-gray-200"
          }`}
        />
      </div>
    </div>
  );
}
