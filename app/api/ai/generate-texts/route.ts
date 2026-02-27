import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateQuoteTexts } from "@/lib/ai-client";
import { createAuditLog, AuditActions } from "@/lib/audit";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, max = 5, windowMs = 60000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const user = session.user as any;

  if (!checkRateLimit(`ai-texts-${user.id}`, 5, 60000)) {
    return NextResponse.json(
      { error: "Hai generato troppi testi di recente. Attendi un minuto." },
      { status: 429 }
    );
  }

  const body = await request.json();

  let packages: Array<{ name: string; description?: string | null }> = [];
  if (body.selectedPackageIds?.length > 0) {
    packages = await prisma.package.findMany({
      where: { id: { in: body.selectedPackageIds }, organizationId: user.organizationId },
      select: { name: true, description: true },
    });
  }

  try {
    const result = await generateQuoteTexts({
      clientName: body.clientName || "il cliente",
      projectObjective: body.projectObjective || "",
      target: body.target || "",
      markets: body.markets || ["IT"],
      selectedPackages: packages,
      selectedAddons: [],
      deliverables: packages.map((p) => p.name),
      language: body.language || "IT",
    });

    await createAuditLog({
      organizationId: user.organizationId,
      userId: user.id,
      action: AuditActions.AI_TEXTS_GENERATED,
      entityType: "AI",
      entityId: "generate-texts",
      metadata: { packageCount: packages.length } as any,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[AI Texts] Errore:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generazione testi fallita." },
      { status: 500 }
    );
  }
}
