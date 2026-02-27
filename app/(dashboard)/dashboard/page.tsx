import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/pricing-engine";
import Link from "next/link";
import { FileText, Users, TrendingUp, Plus, ArrowRight, Clock } from "lucide-react";
import { StatusBadge } from "@/components/yada/StatusBadge";

async function getDashboardData(organizationId: string) {
  const [
    quoteStats,
    recentQuotes,
    clientCount,
    serviceCount,
  ] = await Promise.all([
    prisma.quote.groupBy({
      by: ["status"],
      where: { organizationId, deletedAt: null },
      _count: true,
      _sum: { total: true },
    }),
    prisma.quote.findMany({
      where: { organizationId, deletedAt: null },
      include: { client: { select: { companyName: true } } },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.client.count({
      where: { organizationId, deletedAt: null },
    }),
    prisma.service.count({
      where: { organizationId, isActive: true, deletedAt: null },
    }),
  ]);

  const totalRevenue = quoteStats
    .filter((s) => s.status === "ACCEPTED")
    .reduce((sum, s) => sum + (s._sum.total || 0), 0);

  const totalPending = quoteStats
    .filter((s) => s.status === "SENT")
    .reduce((sum, s) => sum + (s._sum.total || 0), 0);

  return { quoteStats, recentQuotes, clientCount, serviceCount, totalRevenue, totalPending };
}

export default async function DashboardPage() {
  const session = await auth();
  const orgId = (session?.user as any)?.organizationId;
  const data = await getDashboardData(orgId);

  const draftCount = data.quoteStats.find((s) => s.status === "DRAFT")?._count || 0;
  const sentCount = data.quoteStats.find((s) => s.status === "SENT")?._count || 0;
  const acceptedCount = data.quoteStats.find((s) => s.status === "ACCEPTED")?._count || 0;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Buongiorno";
    if (h < 18) return "Buon pomeriggio";
    return "Buona sera";
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-yada-obsidian">
            {greeting()},{" "}
            {session?.user?.name?.split(" ")[0] || "amico"}. 👋
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            {draftCount > 0
              ? `Hai ${draftCount} preventiv${draftCount === 1 ? "o" : "i"} in bozza. Forse è ora di mandarli.`
              : "Tutto in ordine. O quasi."}
          </p>
        </div>
        <Link href="/quotes/new" className="btn-lime flex items-center gap-2">
          <Plus size={16} />
          Nuovo Preventivo
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Fatturato accettato"
          value={formatCurrency(data.totalRevenue)}
          icon={TrendingUp}
          accent
        />
        <StatCard
          label="In attesa di risposta"
          value={formatCurrency(data.totalPending)}
          sub={`${sentCount} preventiv${sentCount === 1 ? "o" : "i"}`}
          icon={Clock}
        />
        <StatCard
          label="Clienti"
          value={data.clientCount.toString()}
          icon={Users}
        />
        <StatCard
          label="Servizi in listino"
          value={data.serviceCount.toString()}
          icon={FileText}
        />
      </div>

      {/* Recent quotes */}
      <div className="yada-card">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-display font-bold text-base">Preventivi recenti</h2>
          <Link href="/quotes" className="text-sm text-gray-400 hover:text-gray-700 flex items-center gap-1">
            Vedi tutti <ArrowRight size={14} />
          </Link>
        </div>

        {data.recentQuotes.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-400 text-sm">
              Nessun preventivo ancora. Cosa aspetti?
            </p>
            <Link href="/quotes/new" className="btn-lime mt-4 inline-flex items-center gap-2">
              <Plus size={14} />
              Crea il primo
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.recentQuotes.map((q) => (
              <Link
                key={q.id}
                href={`/quotes/${q.id}`}
                className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50/80 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-xs text-gray-400">{q.number}</span>
                    <StatusBadge status={q.status as any} />
                  </div>
                  <div className="font-medium text-sm text-yada-obsidian truncate">{q.title}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{q.client?.companyName}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-mono font-semibold text-sm text-yada-obsidian">
                    {formatCurrency(q.total)}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    {new Date(q.updatedAt).toLocaleDateString("it-IT")}
                  </div>
                </div>
                <ArrowRight size={14} className="text-gray-300 flex-shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: any;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-5 border ${
        accent
          ? "bg-yada-obsidian border-yada-obsidian"
          : "bg-white border-gray-100"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`text-xs font-medium ${accent ? "text-white/50" : "text-gray-400"}`}>
          {label}
        </span>
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
            accent ? "bg-yada-lime/20" : "bg-gray-100"
          }`}
        >
          <Icon size={13} className={accent ? "text-yada-lime" : "text-gray-400"} />
        </div>
      </div>
      <div className={`font-display font-bold text-xl ${accent ? "text-yada-lime" : "text-yada-obsidian"}`}>
        {value}
      </div>
      {sub && (
        <div className={`text-xs mt-0.5 ${accent ? "text-white/40" : "text-gray-400"}`}>
          {sub}
        </div>
      )}
    </div>
  );
}
