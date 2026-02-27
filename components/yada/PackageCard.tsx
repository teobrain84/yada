"use client";

import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/pricing-engine";
import { Check, ChevronRight } from "lucide-react";

interface PackageCardProps {
  id: string;
  name: string;
  description?: string | null;
  tier?: string | null;
  bundleDiscount?: number;
  estimatedPrice?: number;
  itemCount?: number;
  isSelected: boolean;
  onToggle: (id: string) => void;
  badge?: string;
}

const tierColors: Record<string, string> = {
  base: "bg-gray-100 text-gray-600",
  pro: "bg-blue-50 text-blue-700",
  premium: "bg-[rgba(200,241,53,0.15)] text-[#6B7A1A]",
};

const tierLabel: Record<string, string> = {
  base: "Base",
  pro: "Pro",
  premium: "Premium",
};

export function PackageCard({
  id,
  name,
  description,
  tier,
  bundleDiscount,
  estimatedPrice,
  itemCount,
  isSelected,
  onToggle,
  badge,
}: PackageCardProps) {
  return (
    <button
      onClick={() => onToggle(id)}
      className={cn(
        "package-card text-left w-full transition-all animate-fade-in",
        isSelected && "package-card-selected"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display font-bold text-sm text-yada-obsidian">{name}</h3>
            {tier && (
              <span
                className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide",
                  tierColors[tier.toLowerCase()] || "bg-gray-100 text-gray-600"
                )}
              >
                {tierLabel[tier.toLowerCase()] || tier}
              </span>
            )}
            {badge && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-yada-lime text-yada-obsidian uppercase tracking-wide">
                {badge}
              </span>
            )}
          </div>
        </div>

        {/* Checkbox */}
        <div
          className={cn(
            "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ml-3 transition-all",
            isSelected
              ? "bg-yada-obsidian border-yada-obsidian"
              : "border-gray-300"
          )}
        >
          {isSelected && <Check size={10} strokeWidth={3} className="text-yada-lime" />}
        </div>
      </div>

      {/* Description */}
      {description && (
        <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">
          {description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
        <div className="flex items-center gap-2">
          {itemCount !== undefined && (
            <span className="text-[10px] text-gray-400">
              {itemCount} servizi inclusi
            </span>
          )}
          {bundleDiscount && bundleDiscount > 0 ? (
            <span className="text-[10px] text-green-600 font-medium">
              -{bundleDiscount}% bundle
            </span>
          ) : null}
        </div>
        {estimatedPrice !== undefined && (
          <span className="font-mono font-semibold text-sm text-yada-obsidian">
            {formatCurrency(estimatedPrice)}
          </span>
        )}
      </div>
    </button>
  );
}
