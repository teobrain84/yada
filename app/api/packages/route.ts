import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreatePackageSchema } from "@/lib/validations/schemas";
import { createAuditLog, AuditActions } from "@/lib/audit";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const orgId = (session.user as any).organizationId;
  const url = new URL(request.url);
  const activeOnly = url.searchParams.get("active") === "true";
  const category = url.searchParams.get("category");

  const packages = await prisma.package.findMany({
    where: {
      organizationId: orgId,
      deletedAt: null,
      ...(activeOnly && { isActive: true }),
      ...(category && { category: category as any }),
    },
    include: {
      items: {
        include: { service: { select: { name: true, basePrice: true, unit: true } } },
      },
      _count: { select: { items: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ packages });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const user = session.user as any;
  if (user.role !== "ADMIN")
    return NextResponse.json({ error: "Solo gli Admin possono gestire i pacchetti" }, { status: 403 });

  const body = await request.json();
  const parsed = CreatePackageSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { items, ...packageData } = parsed.data;

  const pkg = await prisma.$transaction(async (tx) => {
    const p = await tx.package.create({
      data: { ...packageData, organizationId: user.organizationId },
    });
    if (items.length > 0) {
      await tx.packageItem.createMany({
        data: items.map((item) => ({ ...item, packageId: p.id })),
      });
    }
    return p;
  });

  await createAuditLog({
    organizationId: user.organizationId,
    userId: user.id,
    action: AuditActions.PACKAGE_CREATED,
    entityType: "Package",
    entityId: pkg.id,
    after: { name: pkg.name } as any,
  });

  return NextResponse.json(pkg, { status: 201 });
}
