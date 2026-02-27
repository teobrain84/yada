"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Building2, ChevronRight } from "lucide-react";
import type { QuoteFormData } from "@/app/(dashboard)/quotes/new/page";
import { useDebounce } from "@/lib/hooks";

interface Props {
  data: QuoteFormData;
  onUpdate: (updates: Partial<QuoteFormData>) => void;
  onNext: () => void;
}

interface Client {
  id: string;
  companyName: string;
  contactName?: string | null;
  email?: string | null;
  vatNumber?: string | null;
  city?: string | null;
}

export function StepClient({ data, onUpdate, onNext }: Props) {
  const [mode, setMode] = useState<"search" | "new">("search");
  const [search, setSearch] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newClient, setNewClient] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    vatNumber: "",
  });

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    if (debouncedSearch.length < 2) {
      setClients([]);
      return;
    }
    setIsLoading(true);
    fetch(`/api/clients?search=${encodeURIComponent(debouncedSearch)}`)
      .then((r) => r.json())
      .then((d) => setClients(d.clients || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [debouncedSearch]);

  const selectClient = (client: Client) => {
    onUpdate({
      clientId: client.id,
      clientData: {
        companyName: client.companyName,
        contactName: client.contactName || undefined,
        email: client.email || undefined,
        vatNumber: client.vatNumber || undefined,
      },
    });
  };

  const handleNewClientSubmit = async () => {
    if (!newClient.companyName.trim()) return;

    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClient),
      });
      const created = await res.json();
      if (!res.ok) throw new Error(created.error);
      selectClient(created);
      setMode("search");
    } catch (err) {
      alert("Errore nella creazione del cliente.");
    }
  };

  const isValid = !!data.clientId;

  return (
    <div className="yada-card p-6 animate-fade-in">
      <h2 className="font-display font-bold text-xl text-yada-obsidian mb-1">
        Chi è il cliente?
      </h2>
      <p className="text-sm text-gray-400 mb-6">
        Cerca un cliente esistente o aggiungine uno nuovo.
      </p>

      {/* Mode toggle */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => setMode("search")}
          className={`text-sm px-4 py-2 rounded-xl font-medium transition-all ${
            mode === "search"
              ? "bg-yada-obsidian text-white"
              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
          }`}
        >
          Cerca esistente
        </button>
        <button
          onClick={() => setMode("new")}
          className={`text-sm px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-1.5 ${
            mode === "new"
              ? "bg-yada-obsidian text-white"
              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
          }`}
        >
          <Plus size={13} />
          Nuovo cliente
        </button>
      </div>

      {mode === "search" && (
        <div>
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cerca per nome azienda, email, P.IVA…"
              className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all"
            />
          </div>

          {/* Results */}
          {isLoading && (
            <div className="text-sm text-gray-400 text-center py-4">Cerco…</div>
          )}

          {clients.length > 0 && (
            <div className="space-y-1.5">
              {clients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => selectClient(client)}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                    data.clientId === client.id
                      ? "border-yada-lime bg-[rgba(200,241,53,0.06)]"
                      : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 size={16} className="text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-yada-obsidian truncate">
                      {client.companyName}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {[client.contactName, client.email, client.city]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  {data.clientId === client.id && (
                    <span className="text-[10px] font-bold text-yada-lime bg-yada-obsidian px-2 py-0.5 rounded-full">
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {search.length >= 2 && clients.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-400">
                Nessun cliente trovato per "{search}".
              </p>
              <button
                onClick={() => setMode("new")}
                className="mt-2 text-sm text-yada-obsidian underline"
              >
                Crealo adesso
              </button>
            </div>
          )}
        </div>
      )}

      {mode === "new" && (
        <div className="space-y-4">
          <FormField
            label="Nome azienda *"
            value={newClient.companyName}
            onChange={(v) => setNewClient((p) => ({ ...p, companyName: v }))}
            placeholder="Acme S.r.l."
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Referente"
              value={newClient.contactName}
              onChange={(v) => setNewClient((p) => ({ ...p, contactName: v }))}
              placeholder="Mario Rossi"
            />
            <FormField
              label="Email"
              type="email"
              value={newClient.email}
              onChange={(v) => setNewClient((p) => ({ ...p, email: v }))}
              placeholder="mario@acme.it"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Telefono"
              value={newClient.phone}
              onChange={(v) => setNewClient((p) => ({ ...p, phone: v }))}
              placeholder="+39 02 1234567"
            />
            <FormField
              label="P.IVA"
              value={newClient.vatNumber}
              onChange={(v) => setNewClient((p) => ({ ...p, vatNumber: v }))}
              placeholder="IT12345678901"
            />
          </div>

          <button
            onClick={handleNewClientSubmit}
            disabled={!newClient.companyName.trim()}
            className="btn-lime w-full mt-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Salva e seleziona cliente
          </button>
        </div>
      )}

      {/* Selected client display */}
      {data.clientId && data.clientData && (
        <div className="mt-4 p-3.5 bg-[rgba(200,241,53,0.08)] border border-[rgba(200,241,53,0.3)] rounded-xl">
          <div className="text-xs font-semibold text-green-700 mb-1">✓ Cliente selezionato</div>
          <div className="font-semibold text-sm text-yada-obsidian">
            {data.clientData.companyName}
          </div>
          {data.clientData.contactName && (
            <div className="text-xs text-gray-500">{data.clientData.contactName}</div>
          )}
        </div>
      )}

      {/* Next button */}
      <div className="flex justify-end mt-6 pt-4 border-t border-gray-100">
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

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all"
      />
    </div>
  );
}
