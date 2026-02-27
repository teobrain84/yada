"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

export function AdminSettingsForm({ org, clauses }: { org: any; clauses: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: org.name,
    vatRate: org.vatRate,
    currency: org.currency,
    defaultPaymentTerms: org.defaultPaymentTerms || "",
    legalFooter: org.legalFooter || "",
  });

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Section title="Dati Aziendali">
        <Field label="Nome organizzazione">
          <input value={form.name} onChange={e => set("name", e.target.value)} className="input-style" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Aliquota IVA default (%)">
            <input type="number" value={form.vatRate} onChange={e => set("vatRate", parseFloat(e.target.value))}
              min={0} max={100} className="input-style font-mono" />
          </Field>
          <Field label="Valuta">
            <select value={form.currency} onChange={e => set("currency", e.target.value)} className="input-style">
              <option value="EUR">EUR (€)</option>
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </Field>
        </div>
      </Section>

      <Section title="Impostazioni PDF">
        <Field label="Termini di pagamento default">
          <input value={form.defaultPaymentTerms} onChange={e => set("defaultPaymentTerms", e.target.value)}
            placeholder="50% alla firma, 50% alla consegna" className="input-style" />
        </Field>
        <Field label="Footer legale (appare su ogni PDF)">
          <textarea value={form.legalFooter} onChange={e => set("legalFooter", e.target.value)}
            rows={2} placeholder="Nome S.r.l. · P.IVA IT00000000000 · info@email.it"
            className="input-style resize-none" />
        </Field>
      </Section>

      <Section title={`Clausole Legali (${clauses.length})`}>
        {clauses.length === 0 ? (
          <p className="text-sm text-gray-400">Nessuna clausola. Aggiungi le condizioni che vuoi includere nei preventivi.</p>
        ) : (
          <div className="space-y-2">
            {clauses.map(c => (
              <div key={c.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <div className="font-semibold text-sm text-yada-obsidian">{c.title}</div>
                  <div className="text-xs text-gray-400 mt-0.5 line-clamp-2">{c.content}</div>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${c.isDefault ? "bg-yada-lime text-yada-obsidian" : "bg-gray-200 text-gray-500"}`}>
                  {c.isDefault ? "Default" : "Opzionale"}
                </span>
              </div>
            ))}
          </div>
        )}
      </Section>

      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
        <button onClick={handleSave} disabled={loading}
          className="btn-lime flex items-center gap-2 disabled:opacity-40">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Salva impostazioni
        </button>
        {saved && <span className="text-sm text-green-600 font-medium">✓ Salvato</span>}
      </div>

      <style jsx global>{`
        .input-style { @apply w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-yada-lime transition-all; }
      `}</style>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="yada-card p-5">
      <h2 className="font-display font-bold text-sm text-yada-obsidian mb-4">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
