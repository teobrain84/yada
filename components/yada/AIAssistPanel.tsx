"use client";

import { useState } from "react";
import { Sparkles, Loader2, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIAssistPanelProps {
  title?: string;
  description?: string;
  onGenerate: () => Promise<void>;
  isLoading?: boolean;
  result?: string | null;
  error?: string | null;
  className?: string;
  children?: React.ReactNode;
}

export function AIAssistPanel({
  title = "AI Assist",
  description,
  onGenerate,
  isLoading,
  result,
  error,
  className,
  children,
}: AIAssistPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className={cn("ai-panel", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-yada-lime/20 flex items-center justify-center">
            <Sparkles size={12} className="text-yada-lime" />
          </div>
          <span className="font-display font-bold text-sm text-white">{title}</span>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="text-white/40 hover:text-white/80 transition-colors"
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {expanded && (
        <>
          {description && (
            <p className="text-xs text-white/50 mb-4 leading-relaxed">{description}</p>
          )}

          {children}

          {/* Generate button */}
          <button
            onClick={onGenerate}
            disabled={isLoading}
            className={cn(
              "w-full mt-3 flex items-center justify-center gap-2 px-4 py-2.5",
              "bg-yada-lime text-yada-obsidian rounded-xl font-semibold text-sm",
              "hover:bg-yada-lime-soft transition-all",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "active:scale-[0.98]"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>L'AI sta riflettendo...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Genera con AI</span>
              </>
            )}
          </button>

          {/* Error */}
          {error && (
            <div className="mt-3 flex items-start gap-2 text-red-400 text-xs">
              <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xs text-white/70 leading-relaxed whitespace-pre-wrap">
                {result}
              </p>
            </div>
          )}

          {/* Disclaimer */}
          <p className="mt-3 text-[10px] text-white/25 text-center">
            L'AI genera testi. I prezzi vengono dal tuo listino.
          </p>
        </>
      )}
    </div>
  );
}
