import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateServiceSchema } from "@/lib/validations/schemas";
import { createAuditLog, AuditActions } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const orgId = (session.user as any).organizationId;
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const category = url.searchParams.get("category");

  const services = await prisma.service.findMany({
    where: {
      organizationId: orgId,
      deletedAt: null,
      isActive: true,
      ...(category && { category: category as any }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ services });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const user = session.user as any;
  if (user.role !== "ADMIN")
    return NextResponse.json({ error: "Solo gli Admin possono gestire il listino" }, { status: 403 });

  const body = await request.json();
  const parsed = CreateServiceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const service = await prisma.service.create({
    data: { ...parsed.data, organizationId: user.organizationId },
  });

  await createAuditLog({
    organizationId: user.organizationId,
    userId: user.id,
    action: AuditActions.SERVICE_CREATED,
    entityType: "Service",
    entityId: service.id,
    after: { name: service.name, basePrice: service.basePrice } as any,
  });

  return NextResponse.json(service, { status: 201 });
}
