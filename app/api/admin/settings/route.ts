import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog, AuditActions } from "@/lib/audit";

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const user = session.user as any;
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Solo Admin" }, { status: 403 });

  const body = await request.json();
  const { name, vatRate, currency, defaultPaymentTerms, legalFooter } = body;

  const updated = await prisma.organization.update({
    where: { id: user.organizationId },
    data: { name, vatRate: parseFloat(vatRate), currency, defaultPaymentTerms, legalFooter },
  });

  await createAuditLog({
    organizationId: user.organizationId,
    userId: user.id,
    action: AuditActions.SETTINGS_UPDATED,
    entityType: "Organization",
    entityId: user.organizationId,
    after: body,
  });

  return NextResponse.json(updated);
}
