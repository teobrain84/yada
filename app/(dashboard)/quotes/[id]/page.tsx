import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatCurrency } from "@/lib/pricing-engine";
import { StatusBadge } from "@/components/yada/StatusBadge";
import Link from "next/link";
import { ArrowLeft, Download, Send, Edit, Clock, CheckCircle, XCircle } from "lucide-react";
import { QuoteActions } from "@/components/yada/QuoteActions";

async function getQuote(id: string, orgId: string) {
  return prisma.quote.findFirst({
    where: { id, organizationId: orgId, deletedAt: null },
    include: {
      client: true,
      project: true,
      createdBy: { select: { name: true, email: true } },
      lineItems: { orderBy: { sortOrder: "asc" } },
      packages: {
        include: { package: true, lineItems: true },
        orderBy: { sortOrder: "asc" },
      },
      versions: { orderBy: { version: "desc" } },
      legalClauses: {
        include: { clause: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export default async function QuoteDetailPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const orgId = (session?.user as any)?.organizationId;
  const quote = await getQuote(params.id, orgId);
  if (!quote) notFound();

  const canEdit = ["ADMIN", "SALES"].includes((session?.user as any)?.role);
  const isAccepted = quote.status === "ACCEPTED";
  const isRejected = quote.status === "REJECTED";

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link href="/quotes" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-3">
            <ArrowLeft size={14} /> Preventivi
          </Link>
          <div className="flex items-center gap-3 mb-1">
            <span className="font-mono text-sm text-gray-400">{quote.number}</span>
            <StatusBadge status={quote.status as any} size="md" />
            {isAccepted && <span className="text-xs text-green-600">🎉 Il cliente ha detto sì!</span>}
            {isRejected && <span className="text-xs text-red-500">😐 Capita. Si va avanti.</span>}
          </div>
          <h1 className="font-display font-bold text-2xl text-yada-obsidian">{quote.title}</h1>
          <p className="text-sm text-gray-400 mt-1">
            {quote.client.companyName}
            {quote.client.contactName && ` · ${quote.client.contactName}`}
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <a
              href={`/api/quotes/${quote.id}/pdf`}
              target="_blank"
              className="btn-ghost flex items-center gap-2 text-sm"
            >
              <Download size={15} /> PDF
            </a>
            <QuoteActions quoteId={quote.id} status={quote.status} />
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main content */}
        <div className="col-span-2 space-y-5">
          {/* Testo intro */}
          {quote.introText && (
            <div className="yada-card p-5">
              <h2 className="font-display font-bold text-sm text-yada-obsidian mb-3">Introduzione</h2>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{quote.introText}</p>
            </div>
          )}

          {/* Scope of Work */}
          {quote.scopeOfWork && (
            <div className="yada-card p-5">
              <h2 className="font-display font-bold text-sm text-yada-obsidian mb-3">Scope of Work</h2>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{quote.scopeOfWork}</p>
            </div>
          )}

          {/* Servizi */}
          <div className="yada-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
              <h2 className="font-display font-bold text-sm text-yada-obsidian">Dettaglio Servizi</h2>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-5 py-2.5 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Servizio</th>
                  <th className="text-right px-5 py-2.5 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Qtà</th>
                  <th className="text-right px-5 py-2.5 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Prezzo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {quote.lineItems.map((li) => (
                  <tr key={li.id}>
                    <td className="px-5 py-3">
                      <div className="text-sm font-medium text-yada-obsidian">{li.name}</div>
                      {li.priceFormula && (
                        <div className="text-[10px] text-gray-400 font-mono mt-0.5">{li.priceFormula}</div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right text-sm text-gray-500">{li.quantity}</td>
                    <td className="px-5 py-3 text-right font-mono text-sm font-semibold text-yada-obsidian">
                      {formatCurrency(li.computedPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Timeline */}
          {quote.timelineText && (
            <div className="yada-card p-5">
              <h2 className="font-display font-bold text-sm text-yada-obsidian mb-3">Timeline</h2>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{quote.timelineText}</p>
            </div>
          )}

          {/* Versioni */}
          {quote.versions.length > 0 && (
            <div className="yada-card p-5">
              <h2 className="font-display font-bold text-sm text-yada-obsidian mb-3">Storico versioni</h2>
              <div className="space-y-2">
                {quote.versions.map((v) => (
                  <div key={v.id} className="flex items-center gap-3 text-sm">
                    <span className="font-mono text-xs text-gray-400 w-16">v{v.version}</span>
                    <span className="text-gray-600">{v.changeNote || "Aggiornamento"}</span>
                    <span className="ml-auto text-xs text-gray-400">
                      {new Date(v.createdAt).toLocaleDateString("it-IT")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar prezzi */}
        <div className="space-y-4">
          {/* Riepilogo economico */}
          <div className="rounded-2xl border border-gray-100 overflow-hidden bg-white">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Riepilogo</span>
            </div>
            <div className="divide-y divide-gray-50">
              <PriceRow label="Subtotale" amount={quote.subtotal} />
              {quote.discountAmount > 0 && (
                <PriceRow label={`Sconto${quote.discountPercent > 0 ? ` (${quote.discountPercent}%)` : ""}`} amount={-quote.discountAmount} isDiscount />
              )}
              {quote.managementFee > 0 && (
                <PriceRow label={`Fee gestione (${quote.managementFeePercent}%)`} amount={quote.managementFee} />
              )}
              {quote.urgencyMultiplier > 1 && (
                <PriceRow label={`Urgenza (×${quote.urgencyMultiplier})`} amount={quote.subtotal * (quote.urgencyMultiplier - 1)} />
              )}
              <PriceRow label={`IVA (${quote.vatRate}%)`} amount={quote.vatAmount} muted />
            </div>
            <div className="bg-yada-obsidian px-4 py-3.5 flex justify-between items-center">
              <span className="font-display font-bold text-white text-sm">Totale</span>
              <span className="font-mono font-bold text-yada-lime text-xl">{formatCurrency(quote.total)}</span>
            </div>
          </div>

          {/* Info preventivo */}
          <div className="yada-card p-4 space-y-3">
            <InfoItem label="Creato da" value={quote.createdBy.name || quote.createdBy.email} />
            <InfoItem label="Data" value={new Date(quote.createdAt).toLocaleDateString("it-IT")} />
            {quote.validUntil && (
              <InfoItem label="Valido fino al" value={new Date(quote.validUntil).toLocaleDateString("it-IT")} />
            )}
            {quote.paymentTerms && (
              <InfoItem label="Pagamento" value={quote.paymentTerms} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PriceRow({ label, amount, isDiscount, muted }: { label: string; amount: number; isDiscount?: boolean; muted?: boolean }) {
  return (
    <div className="flex justify-between px-4 py-2.5">
      <span className={`text-sm ${muted ? "text-gray-400" : "text-gray-600"}`}>{label}</span>
      <span className={`font-mono text-sm font-medium ${isDiscount ? "text-green-600" : muted ? "text-gray-400" : "text-yada-obsidian"}`}>
        {isDiscount ? "-" : ""}{formatCurrency(Math.abs(amount))}
      </span>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <div className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</div>
      <div className="text-sm font-medium text-yada-obsidian mt-0.5">{value || "—"}</div>
    </div>
  );
}
