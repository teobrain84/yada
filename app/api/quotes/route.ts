import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAuditLog, AuditActions } from "@/lib/audit";
import { computeQuotePricing } from "@/lib/pricing-engine";
import { CreateQuoteSchema } from "@/lib/validations/schemas";

// GET /api/quotes — lista preventivi
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const orgId = (session.user as any).organizationId;
  const { searchParams } = new URL(request.url);

  const status = searchParams.get("status");
  const clientId = searchParams.get("clientId");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);

  const where: any = { organizationId: orgId, deletedAt: null };
  if (status) where.status = status;
  if (clientId) where.clientId = clientId;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { number: { contains: search, mode: "insensitive" } },
      { client: { companyName: { contains: search, mode: "insensitive" } } },
    ];
  }

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      include: {
        client: { select: { companyName: true, contactName: true } },
        createdBy: { select: { name: true } },
        _count: { select: { lineItems: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    }),
    prisma.quote.count({ where }),
  ]);

  return NextResponse.json({ quotes, total, page, pages: Math.ceil(total / limit) });
}

// POST /api/quotes — crea nuovo preventivo
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const user = session.user as any;
  if (!["ADMIN", "SALES"].includes(user.role)) {
    return NextResponse.json({ error: "Permesso negato" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = CreateQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const orgId = user.organizationId;

  // Genera numero preventivo
  const count = await prisma.quote.count({ where: { organizationId: orgId } });
  const year = new Date().getFullYear();
  const number = `YAD-${year}-${String(count + 1).padStart(4, "0")}`;

  // Recupera servizi dai pacchetti selezionati
  const packages = data.packageIds.length > 0
    ? await prisma.package.findMany({
        where: { id: { in: data.packageIds }, organizationId: orgId },
        include: {
          items: {
            include: { service: true },
            where: { isIncluded: true },
          },
        },
      })
    : [];

  // Costruisci line items dai pacchetti
  const lineItemsFromPackages: any[] = [];
  for (const pkg of packages) {
    for (const item of pkg.items) {
      lineItemsFromPackages.push({
        serviceId: item.serviceId,
        name: item.service.name,
        unit: item.service.unit,
        quantity: item.quantity,
        unitPrice: item.service.basePrice,
        computedPrice: item.service.basePrice * item.quantity,
        priceFormula: null,
        isOptional: item.isOptional,
        isIncluded: true,
      });
    }
  }

  // Recupera regole prezzo applicabili
  const pricingRules = await prisma.pricingRule.findMany({
    where: { organizationId: orgId, isActive: true },
  });

  // Calcola prezzi (deterministico)
  const variables: Record<string, number | string | boolean | string[]> = {};
  for (const v of data.variables) {
    variables[v.key] = v.value as number | string | boolean | string[];
  }

  const pricingResult = computeQuotePricing({
    lineItems: lineItemsFromPackages.map((li) => ({
      serviceId: li.serviceId || "",
      serviceName: li.name,
      basePrice: li.unitPrice,
      unit: li.unit || "",
      quantity: li.quantity,
      priceFormula: li.priceFormula,
    })),
    variables: variables as Record<string, number>,
    pricingRules: pricingRules.map((r) => ({
      type: r.type,
      formula: r.formula,
      multiplier: r.multiplier,
      fixedValue: r.fixedValue,
      percentValue: r.percentValue,
      conditions: r.conditions as Record<string, unknown>,
      priority: r.priority,
    })),
    discountPercent: data.discountPercent,
    discountAmount: data.discountAmount,
    urgencyMultiplier: data.urgencyMultiplier,
    managementFeePercent: data.managementFeePercent,
    vatRate: data.vatRate,
  });

  // Crea il preventivo in transazione
  const quote = await prisma.$transaction(async (tx) => {
    const q = await tx.quote.create({
      data: {
        organizationId: orgId,
        clientId: data.clientId,
        projectId: data.projectId,
        createdById: user.id,
        number,
        title: data.title,
        status: "DRAFT",
        subtotal: pricingResult.subtotalBeforeDiscounts,
        discountAmount: pricingResult.discountAmount,
        discountPercent: data.discountPercent,
        urgencyMultiplier: data.urgencyMultiplier,
        managementFee: pricingResult.managementFeeAmount,
        managementFeePercent: data.managementFeePercent,
        vatRate: data.vatRate,
        vatAmount: pricingResult.vatAmount,
        total: pricingResult.total,
        introText: data.introText,
        scopeOfWork: data.scopeOfWork,
        timelineText: data.timelineText,
        paymentTerms: data.paymentTerms,
        validUntil: data.validUntil ? new Date(data.validUntil) : null,
        notes: data.notes,
        internalNotes: data.internalNotes,
      },
    });

    // Crea QuotePackage
    for (let i = 0; i < packages.length; i++) {
      const pkg = packages[i];
      const pkgLineItems = pricingResult.lineItems.filter(
        (li) => pkg.items.some((item) => item.serviceId === li.serviceId)
      );
      const pkgPrice = pkgLineItems.reduce((sum, li) => sum + li.computedPrice, 0);

      await tx.quotePackage.create({
        data: {
          quoteId: q.id,
          packageId: pkg.id,
          sortOrder: i,
          computedPrice: pkgPrice,
          configuredVariables: variables as any,
        },
      });
    }

    // Crea QuoteLineItems
    for (let i = 0; i < pricingResult.lineItems.length; i++) {
      const li = pricingResult.lineItems[i];
      await tx.quoteLineItem.create({
        data: {
          quoteId: q.id,
          serviceId: li.serviceId || null,
          name: li.serviceName,
          unit: li.unit,
          quantity: li.quantity,
          unitPrice: li.unitPrice,
          computedPrice: li.computedPrice,
          priceFormula: li.priceFormula,
          sortOrder: i,
        },
      });
    }

    // Crea QuoteVariables
    for (const v of data.variables) {
      await tx.quoteVariable.create({
        data: {
          quoteId: q.id,
          key: v.key,
          value: v.value as any,
          label: v.label,
        },
      });
    }

    // Collega clausole legali di default
    const defaultClauses = await tx.legalClause.findMany({
      where: { organizationId: orgId, isDefault: true, isActive: true },
    });
    for (const clause of defaultClauses) {
      await tx.quoteLegalClause.create({
        data: { quoteId: q.id, clauseId: clause.id, sortOrder: clause.sortOrder },
      });
    }

    // Prima versione
    await tx.quoteVersion.create({
      data: {
        quoteId: q.id,
        version: 1,
        snapshot: { ...q, lineItems: pricingResult.lineItems } as any,
        changeNote: "Creazione preventivo",
      },
    });

    return q;
  });

  await createAuditLog({
    organizationId: orgId,
    userId: user.id,
    action: AuditActions.QUOTE_CREATED,
    entityType: "Quote",
    entityId: quote.id,
    after: { number, title: data.title, total: pricingResult.total } as any,
    ipAddress: request.headers.get("x-forwarded-for") || undefined,
  });

  return NextResponse.json(quote, { status: 201 });
}
