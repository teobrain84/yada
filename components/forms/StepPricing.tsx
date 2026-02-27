"use client";

import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import type { QuoteFormData } from "@/app/(dashboard)/quotes/new/page";

interface Props {
  data: QuoteFormData;
  onUpdate: (updates: Partial<QuoteFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const URGENCY_OPTIONS = [
  { value: 1, label: "Standard", description: "Tempi normali di produzione" },
  { value: 1.15, label: "+15% Urgente", description: "Tempi ridotti del 30%" },
  { value: 1.3, label: "+30% Rush", description: "Tempi ridotti del 50%" },
];

const PAYMENT_TEMPLATES = [
  "50% alla firma, 50% alla consegna",
  "30% alla firma, 40% SAL, 30% alla consegna",
  "100% alla firma",
  "30 giorni dalla fattura",
  "60 giorni dalla fattura",
];

export function StepPricing({ data, onUpdate, onNext, onBack }: Props) {
  return (
    <div className="yada-card p-6 animate-fade-in">
      <h2 className="font-display font-bold text-xl text-yada-obsidian mb-1">
        Prezzi e condizioni
      </h2>
      <p className="text-sm text-gray-400 mb-6">
        I prezzi base vengono dal listino. Qui puoi aggiungere sconti, urgenze e fee.
      </p>

      <div className="space-y-6">
        {/* Sconto */}
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
          <h3 className="font-display font-semibold text-sm mb-3">Sconto</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">Sconto % (priorità)</label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={data.discountPercent || ""}
                  onChange={(e) =>
                    onUpdate({ discountPercent: Number(e.target.value), discountAmount: 0 })
                  }
                  placeholder="0"
                  className="w-full pr-7 px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:border-yada-lime"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1.5 block">Oppure importo fisso €</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">€</span>
                <input
                  type="number"
                  min={0}
                  value={data.discountAmount || ""}
                  onChange={(e) =>
                    onUpdate({ discountAmount: Number(e.target.value), discountPercent: 0 })
                  }
                  placeholder="0"
                  className="w-full pl-7 pr-3.5 py-2.5 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:border-yada-lime"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Urgenza */}
        <div>
          <h3 className="font-display font-semibold text-sm mb-3">Urgenza</h3>
          <div className="space-y-2">
            {URGENCY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onUpdate({ urgencyMultiplier: opt.value })}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border-2 transition-all ${
                  data.urgencyMultiplier === opt.value
                    ? "border-yada-obsidian bg-gray-50"
                    : "border-gray-100 hover:border-gray-200"
                }`}
              >
                <div className="text-left">
                  <div className="text-sm font-semibold text-yada-obsidian">{opt.label}</div>
                  <div className="text-xs text-gray-400">{opt.description}</div>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border-2 transition-all ${
                    data.urgencyMultiplier === opt.value
                      ? "bg-yada-obsidian border-yada-obsidian"
                      : "border-gray-300"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Management fee */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 mb-1.5">
            Fee di gestione
            <Info size={11} className="text-gray-400" />
          </label>
          <div className="relative w-40">
            <input
              type="number"
              min={0}
              max={30}
              value={data.managementFeePercent || ""}
              onChange={(e) => onUpdate({ managementFeePercent: Number(e.target.value) })}
              placeholder="0"
              className="w-full pr-7 px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:border-yada-lime"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Percentuale applicata al subtotale (es. per ADV management)
          </p>
        </div>

        {/* IVA */}
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Aliquota IVA</label>
          <div className="flex items-center gap-2">
            {[0, 4, 10, 22].map((rate) => (
              <button
                key={rate}
                onClick={() => onUpdate({ vatRate: rate })}
                className={`px-3.5 py-2 rounded-lg text-sm font-mono font-medium border transition-all ${
                  data.vatRate === rate
                    ? "bg-yada-obsidian text-white border-yada-obsidian"
                    : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
                }`}
              >
                {rate}%
              </button>
            ))}
          </div>
        </div>

        {/* Pagamenti */}
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-2 block">
            Modalità di pagamento
          </label>
          <select
            value={data.paymentTerms}
            onChange={(e) => onUpdate({ paymentTerms: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-yada-lime"
          >
            {PAYMENT_TEMPLATES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Validità */}
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1.5 block">
            Validità preventivo
          </label>
          <input
            type="date"
            value={data.validUntil || ""}
            onChange={(e) => onUpdate({ validUntil: e.target.value })}
            min={new Date().toISOString().split("T")[0]}
            className="px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-yada-lime"
          />
          <p className="text-[11px] text-gray-400 mt-1">
            Se non specificato, il preventivo non ha scadenza.
          </p>
        </div>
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
