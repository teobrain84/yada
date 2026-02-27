"use client";

import { ChevronLeft, FileText, Loader2, Send, CheckCircle } from "lucide-react";
import type { QuoteFormData } from "@/app/(dashboard)/quotes/new/page";

interface Props {
  data: QuoteFormData;
  onBack: () => void;
  onSubmit: () => Promise<void>;
  isSubmitting: boolean;
}

export function StepPreview({ data, onBack, onSubmit, isSubmitting }: Props) {
  const itemCount = data.selectedPackageIds.length;

  return (
    <div className="yada-card p-6 animate-fade-in">
      <h2 className="font-display font-bold text-xl text-yada-obsidian mb-1">
        Riepilogo finale
      </h2>
      <p className="text-sm text-gray-400 mb-6">
        Controlla tutto prima di salvare. Potrai sempre modificare il preventivo dopo.
      </p>

      {/* Summary checklist */}
      <div className="space-y-3 mb-6">
        <CheckRow
          label="Cliente"
          value={data.clientData?.companyName || "—"}
          ok={!!data.clientId}
        />
        <CheckRow
          label="Progetto"
          value={data.projectTitle || "—"}
          ok={!!data.projectTitle}
        />
        <CheckRow
          label="Pacchetti"
          value={`${itemCount} selezionati`}
          ok={itemCount > 0}
        />
        <CheckRow
          label="IVA"
          value={`${data.vatRate}%`}
          ok={true}
        />
        <CheckRow
          label="Pagamento"
          value={data.paymentTerms || "—"}
          ok={!!data.paymentTerms}
        />
        <CheckRow
          label="Testo introduttivo"
          value={data.introText ? `${data.introText.length} caratteri` : "Non compilato"}
          ok={!!data.introText}
          optional
        />
        <CheckRow
          label="Scope of Work"
          value={data.scopeOfWork ? `${data.scopeOfWork.length} caratteri` : "Non compilato"}
          ok={!!data.scopeOfWork}
          optional
        />
      </div>

      {/* Info box */}
      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700 mb-6">
        <strong className="font-semibold">Cosa succede dopo il salvataggio?</strong>
        <p className="mt-1 text-xs text-blue-600">
          Il preventivo viene salvato in stato "Bozza". Potrai visualizzare il PDF, 
          modificarlo e inviarlo al cliente quando sei pronto.
        </p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <button
          onClick={onBack}
          disabled={isSubmitting}
          className="btn-ghost flex items-center gap-1.5"
        >
          <ChevronLeft size={15} />
          Indietro
        </button>

        <button
          onClick={onSubmit}
          disabled={isSubmitting || !data.clientId || itemCount === 0}
          className="btn-lime flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed px-6"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Salvataggio…
            </>
          ) : (
            <>
              <FileText size={15} />
              Salva Preventivo
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function CheckRow({
  label,
  value,
  ok,
  optional,
}: {
  label: string;
  value: string;
  ok: boolean;
  optional?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <div className="flex items-center gap-2.5">
        <CheckCircle
          size={14}
          className={ok ? "text-green-500" : optional ? "text-gray-300" : "text-red-400"}
        />
        <span className="text-sm text-gray-600">{label}</span>
      </div>
      <span className="text-sm font-medium text-yada-obsidian truncate max-w-[200px]">
        {value}
      </span>
    </div>
  );
}
