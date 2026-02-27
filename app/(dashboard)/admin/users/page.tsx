import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";

const ROLE_LABELS: Record<string, string> = { ADMIN: "Admin", SALES: "Sales", VIEWER: "Viewer" };
const ROLE_COLORS: Record<string, string> = {
  ADMIN: "bg-yada-lime text-yada-obsidian",
  SALES: "bg-blue-50 text-blue-700",
  VIEWER: "bg-gray-100 text-gray-500",
};

export default async function AdminUsersPage() {
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") redirect("/dashboard");
  const orgId = (session?.user as any)?.organizationId;

  const users = await prisma.user.findMany({
    where: { organizationId: orgId, deletedAt: null },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-yada-obsidian">Utenti & Ruoli</h1>
          <p className="text-sm text-gray-400 mt-0.5">{users.length} utenti nel workspace</p>
        </div>
      </div>

      <div className="yada-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Utente</th>
              <th className="text-left px-5 py-3 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Email</th>
              <th className="text-center px-5 py-3 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Ruolo</th>
              <th className="text-center px-5 py-3 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Stato</th>
              <th className="text-right px-5 py-3 text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Creato</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50/80">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yada-obsidian rounded-full flex items-center justify-center text-yada-lime font-display font-bold text-xs flex-shrink-0">
                      {u.name?.[0]?.toUpperCase() || u.email[0].toUpperCase()}
                    </div>
                    <span className="font-medium text-sm text-yada-obsidian">{u.name || "—"}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm text-gray-500">{u.email}</td>
                <td className="px-5 py-3.5 text-center">
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${ROLE_COLORS[u.role]}`}>
                    {ROLE_LABELS[u.role]}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-center">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${u.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-400"}`}>
                    {u.isActive ? "Attivo" : "Disabilitato"}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right text-xs text-gray-400">
                  {formatDate(u.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700">
        <strong>Per aggiungere utenti:</strong> aggiungi direttamente nel database tramite{" "}
        <code className="font-mono bg-blue-100 px-1.5 py-0.5 rounded">npm run db:studio</code>,
        oppure implementa un flusso di invito email.
      </div>
    </div>
  );
}
