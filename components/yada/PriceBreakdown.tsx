"use client";

import { formatCurrency } from "@/lib/pricing-engine";
import type { QuotePricingResult } from "@/lib/pricing-engine";
import { cn } from "@/lib/utils";
import { TrendingDown, TrendingUp, Receipt, Zap } from "lucide-react";

interface PriceBreakdownProps {
  result: QuotePricingResult;
  className?: string;
  showLineItems?: boolean;
}

export function PriceBreakdown({
  result,
  className,
  showLineItems = false,
}: PriceBreakdownProps) {
  return (
    <div className={cn("rounded-2xl border border-gray-100 overflow-hidden bg-white", className)}>
      {/* Header */}
      <div className="px-5 py-3.5 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
        <Receipt size={14} className="text-gray-400" />
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
          Riepilogo Economico
        </span>
      </div>

      {/* Line items (optional) */}
      {showLineItems && result.lineItems.length > 0 && (
        <div className="px-5 py-3 border-b border-gray-50">
          {result.lineItems.map((item, i) => (
            <div key={i} className="flex justify-between items-center py-1.5">
              <div className="flex-1 min-w-0">
                <span className="text-sm text-gray-700 truncate">{item.name}</span>
                {item.quantity > 1 && (
                  <span className="text-xs text-gray-400 ml-1.5">×{item.quantity}</span>
                )}
              </div>
              <span className="font-mono text-sm text-gray-900 ml-4 flex-shrink-0">
                {formatCurrency(item.computedPrice)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Breakdown rows */}
      <div className="divide-y divide-gray-50">
        {/* Subtotale */}
        <div className="flex justify-between px-5 py-3">
          <span className="text-sm text-gray-500">Subtotale</span>
          <span className="font-mono text-sm text-gray-900">
            {formatCurrency(result.subtotalBeforeDiscounts)}
          </span>
        </div>

        {/* Bundle discount */}
        {result.bundleDiscountAmount > 0 && (
          <div className="flex justify-between px-5 py-3 bg-green-50/50">
            <div className="flex items-center gap-1.5 text-green-700">
              <TrendingDown size={13} />
              <span className="text-sm">Sconto bundle</span>
            </div>
            <span className="font-mono text-sm text-green-700">
              -{formatCurrency(result.bundleDiscountAmount)}
            </span>
          </div>
        )}

        {/* Sconto manuale */}
        {result.discountAmount > result.bundleDiscountAmount && (
          <div className="flex justify-between px-5 py-3 bg-green-50/50">
            <div className="flex items-center gap-1.5 text-green-700">
              <TrendingDown size={13} />
              <span className="text-sm">
                Sconto
                {result.discountPercent > 0 && ` (${result.discountPercent}%)`}
              </span>
            </div>
            <span className="font-mono text-sm text-green-700">
              -{formatCurrency(result.discountAmount - result.bundleDiscountAmount)}
            </span>
          </div>
        )}

        {/* Urgenza */}
        {result.urgencyAmount > 0 && (
          <div className="flex justify-between px-5 py-3 bg-amber-50/50">
            <div className="flex items-center gap-1.5 text-amber-700">
              <Zap size={13} />
              <span className="text-sm">
                Urgenza (×{result.urgencyMultiplier})
              </span>
            </div>
            <span className="font-mono text-sm text-amber-700">
              +{formatCurrency(result.urgencyAmount)}
            </span>
          </div>
        )}

        {/* Management fee */}
        {result.managementFeeAmount > 0 && (
          <div className="flex justify-between px-5 py-3">
            <div className="flex items-center gap-1.5 text-gray-500">
              <TrendingUp size={13} />
              <span className="text-sm">Fee di gestione</span>
            </div>
            <span className="font-mono text-sm text-gray-900">
              +{formatCurrency(result.managementFeeAmount)}
            </span>
          </div>
        )}

        {/* Imponibile */}
        <div className="flex justify-between px-5 py-3 border-t border-gray-200">
          <span className="text-sm font-medium text-gray-700">Imponibile</span>
          <span className="font-mono text-sm font-medium text-gray-900">
            {formatCurrency(result.vatableAmount)}
          </span>
        </div>

        {/* IVA */}
        <div className="flex justify-between px-5 py-3">
          <span className="text-sm text-gray-400">IVA ({result.vatRate}%)</span>
          <span className="font-mono text-sm text-gray-500">
            {formatCurrency(result.vatAmount)}
          </span>
        </div>
      </div>

      {/* Total */}
      <div className="bg-yada-obsidian px-5 py-4 flex justify-between items-center">
        <span className="font-display font-bold text-white text-base">Totale</span>
        <span className="font-mono font-bold text-yada-lime text-2xl">
          {formatCurrency(result.total)}
        </span>
      </div>
    </div>
  );
}
