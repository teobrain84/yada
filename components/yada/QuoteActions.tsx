"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, CheckCircle, XCircle, Loader2, ChevronDown } from "lucide-react";

export function QuoteActions({ quoteId, status }: { quoteId: string; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const updateStatus = async (newStatus: string) => {
    setLoading(true);
    setOpen(false);
    try {
      await fetch(`/api/quotes/${quoteId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const actions: Record<string, Array<{ label: string; icon: any; status: string; color: string }>> = {
    DRAFT: [
      { label: "Segna come Inviato", icon: Send, status: "SENT", color: "text-blue-600" },
    ],
    SENT: [
      { label: "Accettato dal cliente", icon: CheckCircle, status: "ACCEPTED", color: "text-green-600" },
      { label: "Rifiutato dal cliente", icon: XCircle, status: "REJECTED", color: "text-red-600" },
    ],
    ACCEPTED: [],
    REJECTED: [
      { label: "Riapri come Bozza", icon: Send, status: "DRAFT", color: "text-gray-600" },
    ],
  };

  const available = actions[status] || [];
  if (available.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={loading}
        className="btn-lime flex items-center gap-2 text-sm"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
        Azioni
        <ChevronDown size={13} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-elevated z-10 min-w-[220px] py-1 overflow-hidden">
          {available.map((a) => (
            <button
              key={a.status}
              onClick={() => updateStatus(a.status)}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gray-50 ${a.color}`}
            >
              <a.icon size={14} />
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
