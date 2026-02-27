import { describe, it, expect } from "vitest";
import { computeQuotePricing, evaluateFormula } from "../lib/pricing-engine";

describe("evaluateFormula", () => {
  it("calcola formula semplice", () => {
    expect(evaluateFormula("basePrice + pages * 80", { basePrice: 1000, pages: 5 })).toBe(1400);
  });

  it("gestisce formula non sicura", () => {
    expect(evaluateFormula("process.exit(1)", {})).toBe(0);
  });

  it("gestisce variabili mancanti", () => {
    expect(evaluateFormula("basePrice + unknown * 10", { basePrice: 500 })).toBe(0);
  });
});

describe("computeQuotePricing", () => {
  const baseInput = {
    lineItems: [
      { serviceId: "1", serviceName: "Landing Page", basePrice: 1200, unit: "PROJECT", quantity: 1 },
      { serviceId: "2", serviceName: "SEO", basePrice: 800, unit: "PROJECT", quantity: 1 },
    ],
    variables: {},
    pricingRules: [],
  };

  it("calcola subtotale correttamente", () => {
    const result = computeQuotePricing(baseInput);
    expect(result.subtotalBeforeDiscounts).toBe(2000);
  });

  it("applica sconto percentuale", () => {
    const result = computeQuotePricing({ ...baseInput, discountPercent: 10 });
    expect(result.discountAmount).toBe(200);
    expect(result.subtotalAfterDiscounts).toBe(1800);
  });

  it("applica IVA al 22%", () => {
    const result = computeQuotePricing({ ...baseInput, vatRate: 22 });
    expect(result.vatAmount).toBe(440);
    expect(result.total).toBe(2440);
  });

  it("applica moltiplicatore urgenza", () => {
    const result = computeQuotePricing({ ...baseInput, urgencyMultiplier: 1.3 });
    expect(result.urgencyAmount).toBe(600);
  });

  it("calcola totale con tutti i modificatori", () => {
    const result = computeQuotePricing({
      ...baseInput,
      discountPercent: 10,
      urgencyMultiplier: 1.2,
      managementFeePercent: 5,
      vatRate: 22,
    });
    // subtotale: 2000
    // sconto 10%: -200 → 1800
    // urgenza 20%: +360 → 2160
    // fee 5%: +108 → 2268
    // IVA 22%: +498.96 → 2766.96
    expect(result.total).toBeCloseTo(2766.96, 1);
  });

  it("non applica sconto > subtotale", () => {
    const result = computeQuotePricing({ ...baseInput, discountAmount: 9999 });
    expect(result.total).toBeGreaterThan(0);
  });
});
