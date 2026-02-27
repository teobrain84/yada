import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateClientSchema } from "@/lib/validations/schemas";
import { createAuditLog, AuditActions } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const orgId = (session.user as any).organizationId;
  const search = new URL(request.url).searchParams.get("search") || "";

  const clients = await prisma.client.findMany({
    where: {
      organizationId: orgId,
      deletedAt: null,
      ...(search.length >= 2 && {
        OR: [
          { companyName: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { vatNumber: { contains: search, mode: "insensitive" } },
          { contactName: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { companyName: "asc" },
    take: 20,
  });

  return NextResponse.json({ clients });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const user = session.user as any;
  if (!["ADMIN", "SALES"].includes(user.role))
    return NextResponse.json({ error: "Permesso negato" }, { status: 403 });

  const body = await request.json();
  const parsed = CreateClientSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const client = await prisma.client.create({
    data: { ...parsed.data, organizationId: user.organizationId },
  });

  await createAuditLog({
    organizationId: user.organizationId,
    userId: user.id,
    action: AuditActions.CLIENT_CREATED,
    entityType: "Client",
    entityId: client.id,
    after: { companyName: client.companyName } as any,
  });

  return NextResponse.json(client, { status: 201 });
}
