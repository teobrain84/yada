import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog, AuditActions } from "@/lib/audit";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const user = session.user as any;
  if (!["ADMIN", "SALES"].includes(user.role))
    return NextResponse.json({ error: "Permesso negato" }, { status: 403 });

  const { status } = await request.json();
  const validStatuses = ["DRAFT", "SENT", "ACCEPTED", "REJECTED", "ARCHIVED"];
  if (!validStatuses.includes(status))
    return NextResponse.json({ error: "Stato non valido" }, { status: 400 });

  const quote = await prisma.quote.findFirst({
    where: { id: params.id, organizationId: user.organizationId },
  });
  if (!quote) return NextResponse.json({ error: "Non trovato" }, { status: 404 });

  const updates: any = { status };
  if (status === "SENT" && !quote.sentAt) updates.sentAt = new Date();
  if (status === "ACCEPTED") updates.acceptedAt = new Date();
  if (status === "REJECTED") updates.rejectedAt = new Date();

  const updated = await prisma.quote.update({ where: { id: params.id }, data: updates });

  const actionMap: Record<string, string> = {
    SENT: AuditActions.QUOTE_SENT,
    ACCEPTED: AuditActions.QUOTE_ACCEPTED,
    REJECTED: AuditActions.QUOTE_REJECTED,
    DRAFT: AuditActions.QUOTE_UPDATED,
  };

  await createAuditLog({
    organizationId: user.organizationId,
    userId: user.id,
    action: actionMap[status] || AuditActions.QUOTE_UPDATED,
    entityType: "Quote",
    entityId: params.id,
    before: { status: quote.status } as any,
    after: { status } as any,
  });

  return NextResponse.json(updated);
}
