"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Loader2 } from "lucide-react";
import { PackageCard } from "@/components/yada/PackageCard";
import type { QuoteFormData } from "@/app/(dashboard)/quotes/new/page";

interface Props {
  data: QuoteFormData;
  onUpdate: (updates: Partial<QuoteFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

interface Package {
  id: string;
  name: string;
  description?: string | null;
  category: string;
  tier?: string | null;
  bundleDiscount: number;
  _count: { items: number };
}

const CATEGORY_LABELS: Record<string, string> = {
  LANDING: "Landing Page",
  WEBSITE: "Sito Web",
  SOCIAL: "Social Media",
  PHOTO: "Fotografia",
  VIDEO: "Video",
  PRINT_CATALOG: "Cataloghi",
  PRINT_FLYER: "Volantini",
  CUSTOM: "Custom",
};

export function StepPackages({ data, onUpdate, onNext, onBack }: Props) {
  const [packages, setPackages] = useState<Package[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    fetch("/api/packages?active=true")
      .then((r) => r.json())
      .then((d) => setPackages(d.packages || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const togglePackage = (id: string) => {
    const current = data.selectedPackageIds;
    if (current.includes(id)) {
      onUpdate({ selectedPackageIds: current.filter((p) => p !== id) });
    } else {
      onUpdate({ selectedPackageIds: [...current, id] });
    }
  };

  const handleAISuggest = async () => {
    if (!data.projectObjective) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          objective: data.projectObjective,
          target: data.projectTarget,
          markets: data.projectMarkets,
          availablePackages: packages.map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
          })),
        }),
      });
      const result = await res.json();
      setAiSuggestions(result.suggestions || []);
    } catch {
      // silently fail
    } finally {
      setAiLoading(false);
    }
  };

  const categories = ["all", ...Array.from(new Set(packages.map((p) => p.category)))];

  const filtered =
    activeCategory === "all"
      ? packages
      : packages.filter((p) => p.category === activeCategory);

  return (
    <div className="yada-card p-6 animate-fade-in">
      <div className="flex items-start justify-between mb-1">
        <h2 className="font-display font-bold text-xl text-yada-obsidian">
          Scegli i pacchetti
        </h2>
        {data.projectObjective && (
          <button
            onClick={handleAISuggest}
            disabled={aiLoading}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 bg-yada-obsidian text-yada-lime rounded-lg hover:bg-yada-ink transition-all"
          >
            {aiLoading ? (
              <Loader2 size={11} className="animate-spin" />
            ) : (
              <Sparkles size={11} />
            )}
            AI Suggerisci
          </button>
        )}
      </div>
      <p className="text-sm text-gray-400 mb-5">
        {data.selectedPackageIds.length === 0
          ? "Seleziona almeno un pacchetto per continuare."
          : `${data.selectedPackageIds.length} selezionati. Puoi sempre modificare.`}
      </p>

      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && (
        <div className="mb-5 p-4 bg-[#1A1A2E] rounded-xl border border-[#2D2D44]">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={12} className="text-yada-lime" />
            <span className="text-xs font-bold text-yada-lime">Suggerimenti AI</span>
          </div>
          <div className="space-y-3">
            {aiSuggestions.map((s, i) => (
              <div key={i} className="bg-white/5 rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-white">{s.title}</span>
                  <span className="text-[10px] text-yada-lime uppercase tracking-wide font-bold">
                    {s.tier}
                  </span>
                </div>
                <p className="text-[11px] text-white/50 mb-2">{s.rationale}</p>
                <button
                  onClick={() => {
                    onUpdate({ selectedPackageIds: s.recommendedPackageIds || [] });
                    setAiSuggestions([]);
                  }}
                  className="text-[11px] text-yada-lime underline"
                >
                  Applica questa selezione
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div className="flex items-center gap-1.5 mb-4 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${
              activeCategory === cat
                ? "bg-yada-obsidian text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {cat === "all" ? "Tutti" : CATEGORY_LABELS[cat] || cat}
          </button>
        ))}
      </div>

      {/* Package grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((pkg) => (
            <PackageCard
              key={pkg.id}
              id={pkg.id}
              name={pkg.name}
              description={pkg.description}
              tier={pkg.tier}
              bundleDiscount={pkg.bundleDiscount}
              itemCount={pkg._count?.items}
              isSelected={data.selectedPackageIds.includes(pkg.id)}
              onToggle={togglePackage}
            />
          ))}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <button onClick={onBack} className="btn-ghost flex items-center gap-1.5">
          <ChevronLeft size={15} />
          Indietro
        </button>
        <button
          onClick={onNext}
          disabled={data.selectedPackageIds.length === 0}
          className="btn-lime flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Avanti ({data.selectedPackageIds.length})
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
