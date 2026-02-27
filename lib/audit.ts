import { prisma } from "./prisma";

interface AuditParams {
  organizationId: string;
  userId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(params: AuditParams) {
  try {
    await prisma.auditLog.create({
      data: {
        organizationId: params.organizationId,
        userId: params.userId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        before: params.before ?? undefined,
        after: params.after ?? undefined,
        metadata: params.metadata ?? undefined,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    });
  } catch (error) {
    // L'audit log non deve mai far crashare l'applicazione
    console.error("[AuditLog] Errore creazione log:", error);
  }
}

export const AuditActions = {
  // Quotes
  QUOTE_CREATED: "QUOTE_CREATED",
  QUOTE_UPDATED: "QUOTE_UPDATED",
  QUOTE_SENT: "QUOTE_SENT",
  QUOTE_ACCEPTED: "QUOTE_ACCEPTED",
  QUOTE_REJECTED: "QUOTE_REJECTED",
  QUOTE_DELETED: "QUOTE_DELETED",
  QUOTE_VERSION_CREATED: "QUOTE_VERSION_CREATED",
  QUOTE_PDF_GENERATED: "QUOTE_PDF_GENERATED",
  
  // Clients
  CLIENT_CREATED: "CLIENT_CREATED",
  CLIENT_UPDATED: "CLIENT_UPDATED",
  CLIENT_DELETED: "CLIENT_DELETED",
  
  // Services
  SERVICE_CREATED: "SERVICE_CREATED",
  SERVICE_UPDATED: "SERVICE_UPDATED",
  SERVICE_DELETED: "SERVICE_DELETED",
  
  // Packages
  PACKAGE_CREATED: "PACKAGE_CREATED",
  PACKAGE_UPDATED: "PACKAGE_UPDATED",
  PACKAGE_DELETED: "PACKAGE_DELETED",
  
  // Admin
  USER_INVITED: "USER_INVITED",
  USER_ROLE_CHANGED: "USER_ROLE_CHANGED",
  SETTINGS_UPDATED: "SETTINGS_UPDATED",
  
  // AI
  AI_SUGGESTION_REQUESTED: "AI_SUGGESTION_REQUESTED",
  AI_TEXTS_GENERATED: "AI_TEXTS_GENERATED",
} as const;
