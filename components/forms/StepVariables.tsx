"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { QuoteFormData } from "@/app/(dashboard)/quotes/new/page";

interface Props {
  data: QuoteFormData;
  onUpdate: (updates: Partial<QuoteFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

// Common variable definitions (normally loaded from package config)
const COMMON_VARIABLES: Array<{
  key: string;
  label: string;
  type: "number" | "select" | "boolean";
  default: number | string | boolean;
  min?: number;
  max?: number;
  options?: string[];
  description?: string;
}> = [
  {
    key: "pages",
    label: "Numero di pagine",
    type: "number",
    default: 5,
    min: 1,
    max: 50,
    description: "Pagine del sito o numero di prodotti nel catalogo",
  },
  {
    key: "languages",
    label: "Lingue",
    type: "number",
    default: 1,
    min: 1,
    max: 5,
    description: "Quante lingue deve supportare il progetto",
  },
  {
    key: "revisions",
    label: "Round di revisioni",
    type: "number",
    default: 2,
    min: 1,
    max: 5,
    description: "Numero di round di revisione inclusi",
  },
  {
    key: "posts_per_month",
    label: "Post al mese",
    type: "number",
    default: 12,
    min: 4,
    max: 60,
    description: "Per i pacchetti social",
  },
  {
    key: "shooting_days",
    label: "Giornate shooting",
    type: "number",
    default: 1,
    min: 1,
    max: 10,
    description: "Giornate di riprese foto/video",
  },
  {
    key: "complexity",
    label: "Complessità",
    type: "select",
    default: "standard",
    options: ["low", "standard", "high"],
    description: "Incide sui tempi e sul costo",
  },
];

export function StepVariables({ data, onUpdate, onNext, onBack }: Props) {
  const updateVar = (key: string, value: number | string | boolean) => {
    onUpdate({ variables: { ...data.variables, [key]: value } });
  };

  const getValue = (key: string, def: number | string | boolean) => {
    return data.variables[key] ?? def;
  };

  return (
    <div className="yada-card p-6 animate-fade-in">
      <h2 className="font-display font-bold text-xl text-yada-obsidian mb-1">
        Configura i dettagli
      </h2>
      <p className="text-sm text-gray-400 mb-6">
        Questi valori influenzano il calcolo del prezzo. Ogni variazione è tracciata.
      </p>

      <div className="space-y-5">
        {COMMON_VARIABLES.map((v) => (
          <div key={v.key}>
            <div className="flex items-baseline justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-600">{v.label}</label>
              {v.type === "number" && (
                <span className="font-mono font-bold text-sm text-yada-obsidian">
                  {getValue(v.key, v.default)}
                </span>
              )}
            </div>

            {v.description && (
              <p className="text-[11px] text-gray-400 mb-2">{v.description}</p>
            )}

            {v.type === "number" && (
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={v.min}
                  max={v.max}
                  value={Number(getValue(v.key, v.default))}
                  onChange={(e) => updateVar(v.key, Number(e.target.value))}
                  className="flex-1 accent-yada-lime"
                />
                <input
                  type="number"
                  min={v.min}
                  max={v.max}
                  value={Number(getValue(v.key, v.default))}
                  onChange={(e) => updateVar(v.key, Number(e.target.value))}
                  className="w-16 text-center px-2 py-1.5 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:border-yada-lime"
                />
              </div>
            )}

            {v.type === "select" && v.options && (
              <div className="flex gap-2">
                {v.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => updateVar(v.key, opt)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all capitalize ${
                      getValue(v.key, v.default) === opt
                        ? "bg-yada-obsidian text-white border-yada-obsidian"
                        : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {opt === "low" ? "Bassa" : opt === "standard" ? "Standard" : "Alta"}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <button onClick={onBack} className="btn-ghost flex items-center gap-1.5">
          <ChevronLeft size={15} />
          Indietro
        </button>
        <button onClick={onNext} className="btn-lime flex items-center gap-2">
          Avanti
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
