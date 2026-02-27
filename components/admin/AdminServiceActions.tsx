"use client";

import { useState } from "react";
import { Plus, Edit, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  action: "create" | "edit";
  serviceId?: string;
}

const CATEGORIES = ["WEB","SOCIAL","PHOTO","VIDEO","PRINT","ADV","CONSULTING","ADDON"];
const UNITS = ["PROJECT","PAGE","DAY","CONTENT","MONTH","PIECE","HOUR"];
const UNIT_LABELS: Record<string,string> = {
  PROJECT:"A progetto",PAGE:"A pagina",DAY:"Al giorno",
  CONTENT:"A contenuto",MONTH:"Al mese",PIECE:"Al pezzo",HOUR:"All'ora"
};

export function AdminServiceActions({ action, serviceId }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", category: "WEB", unit: "PROJECT",
    basePrice: "", description: "", estimatedDays: "", isActive: true,
  });

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.name || !form.basePrice) return;
    setLoading(true);
    try {
      await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, category: form.category, unit: form.unit,
          basePrice: parseFloat(form.basePrice),
          description: form.description || null,
          estimatedDays: form.estimatedDays ? parseInt(form.estimatedDays) : null,
          isActive: form.isActive,
        }),
      });
      setOpen(false);
      setForm({ name:"",category:"WEB",unit:"PROJECT",basePrice:"",description:"",estimatedDays:"",isActive:true });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  if (action === "edit") {
    return (
      <button className="text-xs text-gray-400 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-100 transition-all">
        <Edit size={13} />
      </button>
    );
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-lime flex items-center gap-2 text-sm">
        <Plus size={15} /> Nuovo servizio
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-elevated">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-display font-bold text-base">Nuovo Servizio</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <Field label="Nome *">
                <input value={form.name} onChange={e => set("name", e.target.value)}
                  placeholder="es. Landing Page Standard"
                  className="input-base" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Categoria">
                  <select value={form.category} onChange={e => set("category", e.target.value)} className="input-base">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Unità">
                  <select value={form.unit} onChange={e => set("unit", e.target.value)} className="input-base">
                    {UNITS.map(u => <option key={u} value={u}>{UNIT_LABELS[u]}</option>)}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Prezzo base (€) *">
                  <input type="number" value={form.basePrice} onChange={e => set("basePrice", e.target.value)}
                    placeholder="0.00" min="0" step="0.01" className="input-base font-mono" />
                </Field>
                <Field label="Giorni stimati">
                  <input type="number" value={form.estimatedDays} onChange={e => set("estimatedDays", e.target.value)}
                    placeholder="es. 5" min="1" className="input-base" />
                </Field>
              </div>
              <Field label="Descrizione">
                <textarea value={form.description} onChange={e => set("description", e.target.value)}
                  rows={2} placeholder="Breve descrizione del servizio…" className="input-base resize-none" />
              </Field>
            </div>
            <div className="p-5 border-t border-gray-100 flex gap-3">
              <button onClick={() => setOpen(false)} className="btn-ghost flex-1">Annulla</button>
              <button onClick={handleSubmit} disabled={loading || !form.name || !form.basePrice}
                className="btn-lime flex-1 flex items-center justify-center gap-2 disabled:opacity-40">
                {loading && <Loader2 size={14} className="animate-spin" />}
                Salva servizio
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .input-base { @apply w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-yada-lime transition-all; }
      `}</style>
    </>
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
