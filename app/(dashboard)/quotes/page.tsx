import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/pricing-engine";
import Link from "next/link";
import { Plus, Search, FileText } from "lucide-react";
import { StatusBadge } from "@/components/yada/StatusBadge";
import { EmptyState } from "@/components/yada/EmptyState";

async function getQuotes(
  organizationId: string,
  params: { search?: string; status?: string; page?: number }
) {
  const where: any = {
    organizationId,
    deletedAt: null,
  };

  if (params.search) {
    where.OR = [
      { title: { contains: params.search, mode: "insensitive" } },
      { number: { contains: params.search, mode: "insensitive" } },
      { client: { companyName: { contains: params.search, mode: "insensitive" } } },
    ];
  }

  if (params.status) {
    where.status = params.status;
  }

  const take = 20;
  const skip = ((params.page || 1) - 1) * take;

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      include: {
        client: { select: { companyName: true, contactName: true } },
        createdBy: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take,
      skip,
    }),
    prisma.quote.count({ where }),
  ]);

  return { quotes, total, pages: Math.ceil(total / take) };
}

interface SearchParams {
  search?: string;
  status?: string;
  page?: string;
}

export default async function QuotesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await auth();
  const orgId = (session?.user as any)?.organizationId;

  const { quotes, total } = await getQuotes(orgId, {
    search: searchParams.search,
    status: searchParams.status,
    page: searchParams.page ? parseInt(searchParams.page) : 1,
  });

  const statuses = ["DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED"];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-yada-obsidian">Preventivi</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} totali</p>
        </div>
        <Link href="/quotes/new" className="btn-lime flex items-center gap-2">
          <Plus size={16} />
          Nuovo Preventivo
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        {/* Search */}
        <form className="flex-1 max-w-sm relative">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            name="search"
            defaultValue={searchParams.search}
            placeholder="Cerca per nome, numero, cliente…"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yada-lime/50 focus:border-yada-lime transition-all"
          />
        </form>

        {/* Status filter */}
        <div className="flex items-center gap-1.5">
          <Link
            href="/quotes"
            className={`text-xs px-3 py-1.5 rounded-full transition-all font-medium ${
              !searchParams.status
                ? "bg-yada-obsidian text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            Tutti
          </Link>
          {statuses.map((s) => (
            <Link
              key={s}
              href={`/quotes?status=${s}`}
              className={`text-xs px-3 py-1.5 rounded-full transition-all font-medium ${
                searchParams.status === s
                  ? "bg-yada-obsidian text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              <StatusBadge status={s as any} showDot={false} />
            </Link>
          ))}
        </div>
      </div>

      {/* Table */}
      {quotes.length === 0 ? (
        <EmptyState
          type={searchParams.search ? "search" : "quotes"}
          action={
            !searchParams.search && (
              <Link href="/quotes/new" className="btn-lime flex items-center gap-2">
                <Plus size={14} />
                Crea il primo preventivo
              </Link>
            )
          }
        />
      ) : (
        <div className="yada-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Numero
                </th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Titolo / Cliente
                </th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Stato
                </th>
                <th className="text-right px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Totale
                </th>
                <th className="text-right px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {quotes.map((q) => (
                <tr
                  key={q.id}
                  className="hover:bg-gray-50/80 transition-colors group"
                >
                  <td className="px-5 py-3.5">
                    <Link href={`/quotes/${q.id}`} className="block">
                      <span className="font-mono text-xs text-gray-400">{q.number}</span>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <Link href={`/quotes/${q.id}`} className="block">
                      <div className="font-medium text-sm text-yada-obsidian group-hover:text-yada-ink transition-colors">
                        {q.title}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {q.client?.companyName}
                      </div>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={q.status as any} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="font-mono font-semibold text-sm text-yada-obsidian">
                      {formatCurrency(q.total)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="text-xs text-gray-400">
                      {new Date(q.updatedAt).toLocaleDateString("it-IT")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
