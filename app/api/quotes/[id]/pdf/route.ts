import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generatePdfFromHtml, buildQuotePdfHtml } from "@/lib/pdf-generator";
import { createAuditLog, AuditActions } from "@/lib/audit";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const user = session.user as any;

  const quote = await prisma.quote.findFirst({
    where: {
      id: params.id,
      organizationId: user.organizationId,
      deletedAt: null,
    },
    include: {
      client: true,
      organization: true,
      lineItems: { orderBy: { sortOrder: "asc" } },
      packages: {
        include: {
          package: true,
          lineItems: true,
        },
        orderBy: { sortOrder: "asc" },
      },
      legalClauses: {
        include: { clause: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!quote) {
    return NextResponse.json({ error: "Preventivo non trovato" }, { status: 404 });
  }

  // Calcola breakdown per il PDF
  const breakdown = [
    {
      label: "Subtotale servizi",
      amount: quote.subtotal,
      type: "item",
    },
  ];

  if (quote.discountAmount > 0) {
    breakdown.push({
      label: `Sconto${quote.discountPercent > 0 ? ` (${quote.discountPercent}%)` : ""}`,
      amount: -quote.discountAmount,
      type: "discount",
    });
  }

  if (quote.managementFee > 0) {
    breakdown.push({
      label: `Fee di gestione (${quote.managementFeePercent}%)`,
      amount: quote.managementFee,
      type: "fee",
    });
  }

  breakdown.push({
    label: `IVA (${quote.vatRate}%)`,
    amount: quote.vatAmount,
    type: "tax",
  });

  breakdown.push({
    label: "Totale",
    amount: quote.total,
    type: "total",
  });

  // Costruisci struttura per PDF
  const packages = quote.packages.map((qp) => ({
    name: qp.package.name,
    computedPrice: qp.computedPrice,
    items: qp.lineItems.map((li) => ({
      name: li.name,
      quantity: li.quantity,
      computedPrice: li.computedPrice,
    })),
  }));

  // Se non ci sono package-level items, usa tutti i line items
  const finalPackages =
    packages.length > 0
      ? packages
      : [
          {
            name: "Servizi",
            computedPrice: quote.subtotal,
            items: quote.lineItems.map((li) => ({
              name: li.name,
              quantity: li.quantity,
              computedPrice: li.computedPrice,
            })),
          },
        ];

  const html = buildQuotePdfHtml({
    quote: {
      number: quote.number,
      title: quote.title,
      status: quote.status,
      introText: quote.introText,
      scopeOfWork: quote.scopeOfWork,
      timelineText: quote.timelineText,
      paymentTerms: quote.paymentTerms,
      validUntil: quote.validUntil,
      subtotal: quote.subtotal,
      discountAmount: quote.discountAmount,
      vatRate: quote.vatRate,
      vatAmount: quote.vatAmount,
      total: quote.total,
      client: quote.client,
    },
    organization: {
      name: quote.organization.name,
      logoUrl: quote.organization.logoUrl,
      legalFooter: quote.organization.legalFooter,
    },
    packages: finalPackages,
    lineItems: quote.lineItems.map((li) => ({
      name: li.name,
      quantity: li.quantity,
      unitPrice: li.unitPrice,
      computedPrice: li.computedPrice,
    })),
    legalClauses: quote.legalClauses.map((qlc) => ({
      title: qlc.clause.title,
      content: qlc.clause.content,
      customContent: qlc.customContent,
    })),
    breakdown,
  });

  try {
    const pdfBuffer = await generatePdfFromHtml(html);

    await createAuditLog({
      organizationId: user.organizationId,
      userId: user.id,
      action: AuditActions.QUOTE_PDF_GENERATED,
      entityType: "Quote",
      entityId: params.id,
    });

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="preventivo-${quote.number}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("[PDF] Errore generazione:", error);
    return NextResponse.json(
      { error: "Errore nella generazione del PDF" },
      { status: 500 }
    );
  }
}
