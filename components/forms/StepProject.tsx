"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { QuoteFormData } from "@/app/(dashboard)/quotes/new/page";

interface Props {
  data: QuoteFormData;
  onUpdate: (updates: Partial<QuoteFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const MARKETS = [
  { code: "IT", label: "🇮🇹 Italia" },
  { code: "EU", label: "🇪🇺 Europa" },
  { code: "US", label: "🇺🇸 USA" },
  { code: "UK", label: "🇬🇧 UK" },
  { code: "GLOBAL", label: "🌍 Global" },
];

export function StepProject({ data, onUpdate, onNext, onBack }: Props) {
  const toggleMarket = (code: string) => {
    const current = data.projectMarkets;
    if (current.includes(code)) {
      onUpdate({ projectMarkets: current.filter((m) => m !== code) });
    } else {
      onUpdate({ projectMarkets: [...current, code] });
    }
  };

  const isValid = data.projectTitle.trim() && data.projectObjective.trim();

  return (
    <div className="yada-card p-6 animate-fade-in">
      <h2 className="font-display font-bold text-xl text-yada-obsidian mb-1">
        Di cosa ha bisogno?
      </h2>
      <p className="text-sm text-gray-400 mb-6">
        Più info ci dai, più il preventivo (e l'AI) sarà utile.
      </p>

      <div className="space-y-5">
        {/* Titolo progetto */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Titolo del progetto *
          </label>
          <input
            value={data.projectTitle}
            onChange={(e) => onUpdate({ projectTitle: e.target.value })}
            placeholder="es. Restyling sito web + social kit Autunno 2025"
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all"
          />
        </div>

        {/* Obiettivo */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Obiettivo principale *
          </label>
          <textarea
            value={data.projectObjective}
            onChange={(e) => onUpdate({ projectObjective: e.target.value })}
            placeholder="es. Aumentare i lead dal sito, migliorare la presenza sui social, lanciare un nuovo prodotto…"
            rows={3}
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all resize-none"
          />
        </div>

        {/* Target */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Target / pubblico
          </label>
          <input
            value={data.projectTarget}
            onChange={(e) => onUpdate({ projectTarget: e.target.value })}
            placeholder="es. PMI italiane, professionisti 30-50 anni, e-commerce B2C…"
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all"
          />
        </div>

        {/* Mercati */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-2">
            Mercati di riferimento
          </label>
          <div className="flex flex-wrap gap-2">
            {MARKETS.map((m) => (
              <button
                key={m.code}
                onClick={() => toggleMarket(m.code)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium ${
                  data.projectMarkets.includes(m.code)
                    ? "bg-yada-obsidian text-white border-yada-obsidian"
                    : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Deadline */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            Deadline (opzionale)
          </label>
          <input
            type="date"
            value={data.projectDeadline || ""}
            onChange={(e) => onUpdate({ projectDeadline: e.target.value })}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all"
          />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <button onClick={onBack} className="btn-ghost flex items-center gap-1.5">
          <ChevronLeft size={15} />
          Indietro
        </button>
        <button
          onClick={onNext}
          disabled={!isValid}
          className="btn-lime flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Avanti
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
