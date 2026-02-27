import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { formatCurrency } from "@/lib/pricing-engine";
import { EmptyState } from "@/components/yada/EmptyState";

const CAT_LABELS: Record<string, string> = {
  LANDING:"Landing Page", WEBSITE:"Sito Web", SOCIAL:"Social Media",
  PHOTO:"Fotografia", VIDEO:"Video", PRINT_CATALOG:"Cataloghi",
  PRINT_FLYER:"Volantini", CUSTOM:"Custom",
};

export default async function AdminPackagesPage() {
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") redirect("/dashboard");
  const orgId = (session?.user as any)?.organizationId;

  const packages = await prisma.package.findMany({
    where: { organizationId: orgId, deletedAt: null },
    include: {
      items: { include: { service: { select: { name: true, basePrice: true } } } },
      _count: { select: { items: true } },
    },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-yada-obsidian">Pacchetti</h1>
          <p className="text-sm text-gray-400 mt-0.5">{packages.length} bundle configurati</p>
        </div>
      </div>

      {packages.length === 0 ? (
        <EmptyState type="packages" />
      ) : (
        <div className="grid-cards">
          {packages.map((pkg) => {
            const baseTotal = pkg.items.reduce((s, i) => s + i.service.basePrice * i.quantity, 0);
            return (
              <div key={pkg.id} className="yada-card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">{CAT_LABELS[pkg.category]}</div>
                    <div className="font-display font-bold text-sm text-yada-obsidian">{pkg.name}</div>
                    {pkg.tier && (
                      <span className="text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full mt-1 inline-block capitalize">{pkg.tier}</span>
                    )}
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${pkg.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                    {pkg.isActive ? "Attivo" : "Off"}
                  </span>
                </div>

                {pkg.description && (
                  <p className="text-xs text-gray-400 leading-relaxed mb-3 line-clamp-2">{pkg.description}</p>
                )}

                <div className="space-y-1 mb-3">
                  {pkg.items.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex justify-between text-xs">
                      <span className="text-gray-500 truncate">{item.service.name}</span>
                      <span className="font-mono text-gray-400 flex-shrink-0 ml-2">{formatCurrency(item.service.basePrice)}</span>
                    </div>
                  ))}
                  {pkg._count.items > 3 && (
                    <div className="text-xs text-gray-400">+{pkg._count.items - 3} altri servizi…</div>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs text-gray-400">{pkg._count.items} servizi</span>
                  <div className="text-right">
                    <div className="font-mono font-bold text-sm text-yada-obsidian">{formatCurrency(baseTotal)}</div>
                    {pkg.bundleDiscount > 0 && (
                      <div className="text-[10px] text-green-600">-{pkg.bundleDiscount}% bundle</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
