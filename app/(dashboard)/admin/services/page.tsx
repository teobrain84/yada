import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { formatCurrency } from "@/lib/pricing-engine";
import { EmptyState } from "@/components/yada/EmptyState";
import { AdminServiceActions } from "@/components/admin/AdminServiceActions";

const CATEGORY_LABELS: Record<string, string> = {
  WEB: "Web", SOCIAL: "Social", PHOTO: "Foto", VIDEO: "Video",
  PRINT: "Stampa", ADV: "ADV", CONSULTING: "Consulenza", ADDON: "Add-on",
};
const UNIT_LABELS: Record<string, string> = {
  PROJECT: "a progetto", PAGE: "a pagina", DAY: "al giorno",
  CONTENT: "a contenuto", MONTH: "al mese", PIECE: "al pezzo", HOUR: "all'ora",
};

export default async function AdminServicesPage() {
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") redirect("/dashboard");
  const orgId = (session?.user as any)?.organizationId;

  const services = await prisma.service.findMany({
    where: { organizationId: orgId, deletedAt: null },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  const grouped = services.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {} as Record<string, typeof services>);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-yada-obsidian">Listino Servizi</h1>
          <p className="text-sm text-gray-400 mt-0.5">{services.length} servizi configurati</p>
        </div>
        <AdminServiceActions action="create" />
      </div>

      {services.length === 0 ? (
        <EmptyState type="services" />
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, items]) => (
            <div key={cat}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  {CATEGORY_LABELS[cat] || cat}
                </span>
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-400">{items.length}</span>
              </div>
              <div className="yada-card overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="text-left px-5 py-2.5 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Servizio</th>
                      <th className="text-left px-5 py-2.5 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Unità</th>
                      <th className="text-right px-5 py-2.5 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Prezzo base</th>
                      <th className="text-center px-5 py-2.5 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Stato</th>
                      <th className="px-5 py-2.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {items.map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50/80">
                        <td className="px-5 py-3">
                          <div className="font-medium text-sm text-yada-obsidian">{s.name}</div>
                          {s.description && (
                            <div className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{s.description}</div>
                          )}
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-500">{UNIT_LABELS[s.unit] || s.unit}</td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-sm text-yada-obsidian">
                          {formatCurrency(s.basePrice)}
                        </td>
                        <td className="px-5 py-3 text-center">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${s.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                            {s.isActive ? "Attivo" : "Inattivo"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <AdminServiceActions action="edit" serviceId={s.id} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
