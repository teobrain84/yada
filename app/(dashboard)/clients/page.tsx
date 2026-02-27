import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, Building2, Search } from "lucide-react";
import { EmptyState } from "@/components/yada/EmptyState";

async function getClients(orgId: string, search?: string) {
  return prisma.client.findMany({
    where: {
      organizationId: orgId,
      deletedAt: null,
      ...(search && {
        OR: [
          { companyName: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    include: { _count: { select: { quotes: true } } },
    orderBy: { companyName: "asc" },
  });
}

export default async function ClientsPage({ searchParams }: { searchParams: { search?: string } }) {
  const session = await auth();
  const orgId = (session?.user as any)?.organizationId;
  const clients = await getClients(orgId, searchParams.search);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-yada-obsidian">Clienti</h1>
          <p className="text-sm text-gray-400 mt-0.5">{clients.length} registrati</p>
        </div>
      </div>

      {/* Search */}
      <form className="mb-6">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            name="search"
            defaultValue={searchParams.search}
            placeholder="Cerca cliente…"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime"
          />
        </div>
      </form>

      {clients.length === 0 ? (
        <EmptyState type={searchParams.search ? "search" : "clients"} />
      ) : (
        <div className="grid-cards">
          {clients.map((c) => (
            <div key={c.id} className="yada-card p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Building2 size={18} className="text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-sm text-yada-obsidian truncate">{c.companyName}</div>
                  {c.contactName && <div className="text-xs text-gray-400 mt-0.5">{c.contactName}</div>}
                </div>
              </div>
              {c.email && <div className="text-xs text-gray-400 mb-1">{c.email}</div>}
              {c.vatNumber && <div className="text-xs text-gray-400">P.IVA: {c.vatNumber}</div>}
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-400">{c._count.quotes} preventivi</span>
                <Link href={`/quotes?clientId=${c.id}`} className="text-xs text-yada-obsidian font-medium hover:underline">
                  Vedi →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
