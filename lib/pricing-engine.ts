/**
 * Yada Factory — Pricing Engine
 * DETERMINISTICO E TRACCIABILE.
 * L'AI non tocca i prezzi. Mai.
 */

export interface PricingVariable {
  [key: string]: number | string | boolean | string[];
}

export interface LineItemInput {
  serviceId: string;
  serviceName: string;
  basePrice: number;
  unit: string;
  quantity: number;
  priceFormula?: string | null;
  isOptional?: boolean;
  isIncluded?: boolean;
}

export interface ComputedLineItem extends LineItemInput {
  unitPrice: number;
  computedPrice: number;
  formulaExplained: string;
}

export interface PricingRuleInput {
  type: string;
  formula?: string | null;
  multiplier?: number | null;
  fixedValue?: number | null;
  percentValue?: number | null;
  conditions?: Record<string, unknown> | null;
  priority: number;
}

export interface QuotePricingInput {
  lineItems: LineItemInput[];
  variables: PricingVariable;
  pricingRules: PricingRuleInput[];
  discountPercent?: number;
  discountAmount?: number;
  urgencyMultiplier?: number;
  managementFeePercent?: number;
  vatRate?: number;
  bundleDiscount?: number;
}

export interface QuotePricingResult {
  lineItems: ComputedLineItem[];
  subtotalBeforeDiscounts: number;
  bundleDiscountAmount: number;
  discountAmount: number;
  discountPercent: number;
  subtotalAfterDiscounts: number;
  urgencyMultiplier: number;
  urgencyAmount: number;
  managementFeeAmount: number;
  vatableAmount: number;
  vatRate: number;
  vatAmount: number;
  total: number;
  breakdown: BreakdownEntry[];
}

export interface BreakdownEntry {
  label: string;
  amount: number;
  type: "item" | "discount" | "fee" | "tax" | "total";
  isPositive: boolean;
}

/**
 * Valuta una formula prezzo in modo sicuro.
 * Variabili disponibili: le PricingVariable + basePrice, quantity.
 * NESSUN codice arbitrario: usa un parser semplice.
 */
export function evaluateFormula(
  formula: string,
  variables: Record<string, number>
): number {
  // Sostituisce variabili conosciute nella formula
  let expr = formula;
  
  // Ordina le variabili per lunghezza decrescente per evitare sostituzioni parziali
  const sortedVars = Object.entries(variables).sort(
    ([a], [b]) => b.length - a.length
  );
  
  for (const [key, value] of sortedVars) {
    expr = expr.replace(new RegExp(`\\b${key}\\b`, "g"), String(value));
  }

  // Whitelist: solo numeri, operatori matematici e parentesi
  if (!/^[\d\s\+\-\*\/\(\)\.\,]+$/.test(expr)) {
    console.warn(`[PricingEngine] Formula non sicura ignorata: "${formula}" → "${expr}"`);
    return 0;
  }

  try {
    // eslint-disable-next-line no-new-func
    const result = new Function(`"use strict"; return (${expr})`)();
    return typeof result === "number" && isFinite(result) ? result : 0;
  } catch {
    console.warn(`[PricingEngine] Errore formula: "${expr}"`);
    return 0;
  }
}

/**
 * Calcola il prezzo di un singolo line item.
 */
function computeLineItem(
  item: LineItemInput,
  variables: PricingVariable
): ComputedLineItem {
  const numericVars: Record<string, number> = {
    basePrice: item.basePrice,
    quantity: item.quantity,
  };

  // Converti le variabili numeriche
  for (const [k, v] of Object.entries(variables)) {
    if (typeof v === "number") numericVars[k] = v;
    else if (typeof v === "string" && !isNaN(Number(v)))
      numericVars[k] = Number(v);
  }

  let unitPrice = item.basePrice;
  let formulaExplained = `€${item.basePrice} (prezzo base)`;

  if (item.priceFormula) {
    const result = evaluateFormula(item.priceFormula, numericVars);
    if (result > 0) {
      unitPrice = result;
      formulaExplained = `Formula: ${item.priceFormula} = €${result.toFixed(2)}`;
    }
  }

  const computedPrice = roundCents(unitPrice * item.quantity);

  return {
    ...item,
    unitPrice,
    computedPrice,
    formulaExplained,
  };
}

/**
 * MOTORE PRINCIPALE: calcola tutto il preventivo.
 */
export function computeQuotePricing(
  input: QuotePricingInput
): QuotePricingResult {
  const {
    lineItems,
    variables,
    discountPercent = 0,
    discountAmount = 0,
    urgencyMultiplier = 1,
    managementFeePercent = 0,
    vatRate = 22,
    bundleDiscount = 0,
  } = input;

  // 1. Calcola ogni line item
  const computed = lineItems
    .filter((i) => i.isIncluded !== false)
    .map((item) => computeLineItem(item, variables));

  // 2. Subtotale grezzo
  const subtotalBeforeDiscounts = roundCents(
    computed.reduce((sum, i) => sum + i.computedPrice, 0)
  );

  // 3. Sconto bundle
  const bundleDiscountAmount = roundCents(
    subtotalBeforeDiscounts * (bundleDiscount / 100)
  );

  // 4. Sconto manuale (priorità % > €)
  let manualDiscountAmount = 0;
  if (discountPercent > 0) {
    manualDiscountAmount = roundCents(
      (subtotalBeforeDiscounts - bundleDiscountAmount) * (discountPercent / 100)
    );
  } else if (discountAmount > 0) {
    manualDiscountAmount = Math.min(
      discountAmount,
      subtotalBeforeDiscounts - bundleDiscountAmount
    );
  }

  const totalDiscountAmount = bundleDiscountAmount + manualDiscountAmount;
  const subtotalAfterDiscounts = roundCents(
    subtotalBeforeDiscounts - totalDiscountAmount
  );

  // 5. Moltiplicatore urgenza
  const urgencyAmount = roundCents(
    subtotalAfterDiscounts * (urgencyMultiplier - 1)
  );
  const subtotalWithUrgency = roundCents(
    subtotalAfterDiscounts + urgencyAmount
  );

  // 6. Fee di gestione
  const managementFeeAmount = roundCents(
    subtotalWithUrgency * (managementFeePercent / 100)
  );

  // 7. Imponibile + IVA
  const vatableAmount = roundCents(subtotalWithUrgency + managementFeeAmount);
  const vatAmount = roundCents(vatableAmount * (vatRate / 100));
  const total = roundCents(vatableAmount + vatAmount);

  // 8. Breakdown per UI
  const breakdown: BreakdownEntry[] = [
    {
      label: "Subtotale servizi",
      amount: subtotalBeforeDiscounts,
      type: "item",
      isPositive: true,
    },
  ];

  if (bundleDiscountAmount > 0) {
    breakdown.push({
      label: `Sconto bundle (${bundleDiscount}%)`,
      amount: -bundleDiscountAmount,
      type: "discount",
      isPositive: false,
    });
  }

  if (manualDiscountAmount > 0) {
    breakdown.push({
      label: discountPercent > 0
        ? `Sconto (${discountPercent}%)`
        : "Sconto applicato",
      amount: -manualDiscountAmount,
      type: "discount",
      isPositive: false,
    });
  }

  if (urgencyAmount > 0) {
    breakdown.push({
      label: `Maggiorazione urgenza (×${urgencyMultiplier})`,
      amount: urgencyAmount,
      type: "fee",
      isPositive: true,
    });
  }

  if (managementFeeAmount > 0) {
    breakdown.push({
      label: `Fee di gestione (${managementFeePercent}%)`,
      amount: managementFeeAmount,
      type: "fee",
      isPositive: true,
    });
  }

  breakdown.push({
    label: `IVA (${vatRate}%)`,
    amount: vatAmount,
    type: "tax",
    isPositive: true,
  });

  breakdown.push({
    label: "Totale",
    amount: total,
    type: "total",
    isPositive: true,
  });

  return {
    lineItems: computed,
    subtotalBeforeDiscounts,
    bundleDiscountAmount,
    discountAmount: totalDiscountAmount,
    discountPercent,
    subtotalAfterDiscounts,
    urgencyMultiplier,
    urgencyAmount,
    managementFeeAmount,
    vatableAmount,
    vatRate,
    vatAmount,
    total,
    breakdown,
  };
}

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatCurrency(
  amount: number,
  currency = "EUR",
  locale = "it-IT"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
