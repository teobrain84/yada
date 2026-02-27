"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Step {
  id: number;
  label: string;
  description?: string;
}

interface QuoteStepperProps {
  steps: Step[];
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export function QuoteStepper({ steps, currentStep, onStepClick }: QuoteStepperProps) {
  return (
    <div className="flex items-center gap-0 w-full">
      {steps.map((step, idx) => {
        const isDone = currentStep > step.id;
        const isActive = currentStep === step.id;
        const isClickable = onStepClick && isDone;

        return (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            <button
              onClick={() => isClickable && onStepClick(step.id)}
              disabled={!isClickable}
              className={cn(
                "flex items-center gap-3 group",
                isClickable && "cursor-pointer"
              )}
            >
              {/* Dot */}
              <div
                className={cn(
                  "step-dot flex-shrink-0",
                  isDone && "step-dot-done",
                  isActive && "step-dot-active",
                  !isDone && !isActive && "step-dot-idle"
                )}
              >
                {isDone ? (
                  <Check size={14} strokeWidth={2.5} />
                ) : (
                  <span className="text-xs">{step.id}</span>
                )}
              </div>

              {/* Label */}
              <div className="hidden sm:block">
                <div
                  className={cn(
                    "text-xs font-semibold font-display leading-none",
                    isActive && "text-yada-obsidian",
                    isDone && "text-gray-500",
                    !isDone && !isActive && "text-gray-300"
                  )}
                >
                  {step.label}
                </div>
                {step.description && (
                  <div className="text-[10px] text-gray-400 mt-0.5 hidden lg:block">
                    {step.description}
                  </div>
                )}
              </div>
            </button>

            {/* Connector */}
            {idx < steps.length - 1 && (
              <div className="flex-1 mx-3">
                <div
                  className={cn(
                    "h-[1px] w-full transition-all duration-300",
                    isDone ? "bg-yada-obsidian" : "bg-gray-200"
                  )}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
