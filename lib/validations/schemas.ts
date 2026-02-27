import { z } from "zod";

// ============================================================
// CLIENT SCHEMAS
// ============================================================
export const CreateClientSchema = z.object({
  companyName: z.string().min(1, "Nome azienda obbligatorio").max(200),
  contactName: z.string().max(100).optional().nullable(),
  email: z.string().email("Email non valida").optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
  vatNumber: z.string().max(20).optional().nullable(),
  fiscalCode: z.string().max(20).optional().nullable(),
  address: z.string().max(200).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  province: z.string().max(10).optional().nullable(),
  zip: z.string().max(10).optional().nullable(),
  country: z.string().max(5).default("IT"),
  notes: z.string().max(1000).optional().nullable(),
  tags: z.array(z.string()).default([]),
});

export type CreateClientInput = z.infer<typeof CreateClientSchema>;

// ============================================================
// SERVICE SCHEMAS
// ============================================================
export const CreateServiceSchema = z.object({
  name: z.string().min(1).max(200),
  internalCode: z.string().max(50).optional().nullable(),
  category: z.enum([
    "WEB", "SOCIAL", "PHOTO", "VIDEO", "PRINT", "ADV", "CONSULTING", "ADDON",
  ]),
  description: z.string().max(1000).optional().nullable(),
  unit: z.enum(["PROJECT", "PAGE", "DAY", "CONTENT", "MONTH", "PIECE", "HOUR"]),
  basePrice: z.number().positive("Il prezzo deve essere positivo"),
  minPrice: z.number().positive().optional().nullable(),
  maxPrice: z.number().positive().optional().nullable(),
  estimatedDays: z.number().int().positive().optional().nullable(),
  tags: z.array(z.string()).default([]),
  languages: z.array(z.string()).default(["IT"]),
  dependsOn: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
  metadata: z.record(z.unknown()).optional().nullable(),
});

export type CreateServiceInput = z.infer<typeof CreateServiceSchema>;

// ============================================================
// PACKAGE SCHEMAS
// ============================================================
export const PackageItemSchema = z.object({
  serviceId: z.string().cuid(),
  isOptional: z.boolean().default(false),
  isIncluded: z.boolean().default(true),
  quantity: z.number().positive().default(1),
  quantityFormula: z.string().max(200).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

export const CreatePackageSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  category: z.enum([
    "LANDING", "WEBSITE", "SOCIAL", "PHOTO", "VIDEO", "PRINT_CATALOG", "PRINT_FLYER", "CUSTOM",
  ]),
  description: z.string().max(1000).optional().nullable(),
  tier: z.string().max(20).optional().nullable(),
  bundleDiscount: z.number().min(0).max(100).default(0),
  isActive: z.boolean().default(true),
  variableSchema: z.record(z.unknown()).optional().nullable(),
  items: z.array(PackageItemSchema).default([]),
});

export type CreatePackageInput = z.infer<typeof CreatePackageSchema>;

// ============================================================
// QUOTE SCHEMAS
// ============================================================
export const QuoteVariableSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.union([z.number(), z.string(), z.boolean(), z.array(z.string())]),
  label: z.string().max(100).optional().nullable(),
});

export const QuoteLineItemSchema = z.object({
  serviceId: z.string().optional().nullable(),
  quotePackageId: z.string().optional().nullable(),
  name: z.string().min(1).max(200),
  description: z.string().max(500).optional().nullable(),
  unit: z.string().max(50).optional().nullable(),
  quantity: z.number().positive().default(1),
  unitPrice: z.number().min(0),
  computedPrice: z.number().min(0),
  priceFormula: z.string().max(500).optional().nullable(),
  isOptional: z.boolean().default(false),
  isIncluded: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  notes: z.string().max(500).optional().nullable(),
});

export const CreateQuoteSchema = z.object({
  clientId: z.string().cuid(),
  projectId: z.string().cuid().optional().nullable(),
  title: z.string().min(1).max(300),
  validUntil: z.string().datetime().optional().nullable(),
  paymentTerms: z.string().max(500).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  internalNotes: z.string().max(2000).optional().nullable(),

  // Pricing
  discountPercent: z.number().min(0).max(100).default(0),
  discountAmount: z.number().min(0).default(0),
  urgencyMultiplier: z.number().min(1).max(3).default(1),
  managementFeePercent: z.number().min(0).max(50).default(0),
  vatRate: z.number().min(0).max(100).default(22),

  // Content
  introText: z.string().max(2000).optional().nullable(),
  scopeOfWork: z.string().max(5000).optional().nullable(),
  timelineText: z.string().max(2000).optional().nullable(),

  // Packages, variables, line items
  packageIds: z.array(z.string().cuid()).default([]),
  variables: z.array(QuoteVariableSchema).default([]),
  lineItems: z.array(QuoteLineItemSchema).default([]),
  legalClauseIds: z.array(z.string().cuid()).default([]),
});

export type CreateQuoteInput = z.infer<typeof CreateQuoteSchema>;

// ============================================================
// AI REQUEST SCHEMAS
// ============================================================
export const AISuggestSchema = z.object({
  objective: z.string().min(10).max(1000),
  target: z.string().max(500).optional().default(""),
  markets: z.array(z.string()).default(["IT"]),
  budget: z.string().max(100).optional().nullable(),
  deadline: z.string().max(100).optional().nullable(),
});

export const AIGenerateTextsSchema = z.object({
  quoteId: z.string().cuid(),
  language: z.enum(["IT", "EN", "FR"]).default("IT"),
});

// ============================================================
// PAGINATION + FILTERS
// ============================================================
export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().max(200).optional(),
  sortBy: z.string().max(50).optional(),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
});

export const QuoteFiltersSchema = PaginationSchema.extend({
  status: z
    .enum(["DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED", "ARCHIVED"])
    .optional(),
  clientId: z.string().cuid().optional(),
});
