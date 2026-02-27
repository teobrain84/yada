import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { suggestPackages } from "@/lib/ai-client";
import { createAuditLog, AuditActions } from "@/lib/audit";

// Simple in-memory rate limiter (in production usa Redis)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests = 10, windowMs = 60000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) return false;
  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const user = session.user as any;

  // Rate limit: max 10 richieste AI al minuto per utente
  if (!checkRateLimit(`ai-suggest-${user.id}`, 10, 60000)) {
    return NextResponse.json(
      {
        error: "Troppi suggerimenti AI in poco tempo. Aspetta un minuto e riprova.",
      },
      { status: 429 }
    );
  }

  const body = await request.json();

  if (!body.objective || body.objective.length < 10) {
    return NextResponse.json(
      { error: "Descrivi l'obiettivo del progetto (almeno 10 caratteri)" },
      { status: 400 }
    );
  }

  try {
    const result = await suggestPackages({
      objective: body.objective,
      target: body.target || "",
      markets: body.markets || ["IT"],
      budget: body.budget,
      deadline: body.deadline,
      availablePackages: body.availablePackages || [],
      availableAddons: body.availableAddons || [],
    });

    await createAuditLog({
      organizationId: user.organizationId,
      userId: user.id,
      action: AuditActions.AI_SUGGESTION_REQUESTED,
      entityType: "AI",
      entityId: "suggest",
      metadata: { objective: body.objective.slice(0, 100) } as any,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[AI Suggest] Errore:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "L'AI si è presa una pausa. Riprova tra un momento.",
      },
      { status: 500 }
    );
  }
}
