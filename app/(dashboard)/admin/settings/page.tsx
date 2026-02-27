import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";

export default async function AdminSettingsPage() {
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") redirect("/dashboard");
  const orgId = (session?.user as any)?.organizationId;

  const org = await prisma.organization.findUnique({ where: { id: orgId } });
  if (!org) redirect("/dashboard");

  const clauses = await prisma.legalClause.findMany({
    where: { organizationId: orgId, isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="font-display font-bold text-2xl text-yada-obsidian mb-1">Impostazioni</h1>
      <p className="text-sm text-gray-400 mb-8">Configurazioni generali del workspace.</p>
      <AdminSettingsForm org={org} clauses={clauses} />
    </div>
  );
}
