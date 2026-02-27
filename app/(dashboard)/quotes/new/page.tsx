"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { QuoteStepper } from "@/components/yada/QuoteStepper";
import { StepClient } from "@/components/forms/StepClient";
import { StepProject } from "@/components/forms/StepProject";
import { StepPackages } from "@/components/forms/StepPackages";
import { StepVariables } from "@/components/forms/StepVariables";
import { StepPricing } from "@/components/forms/StepPricing";
import { StepTexts } from "@/components/forms/StepTexts";
import { StepPreview } from "@/components/forms/StepPreview";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const STEPS = [
  { id: 1, label: "Cliente", description: "Chi è il cliente" },
  { id: 2, label: "Progetto", description: "Obiettivi e contesto" },
  { id: 3, label: "Pacchetti", description: "Scegli i servizi" },
  { id: 4, label: "Variabili", description: "Configura i dettagli" },
  { id: 5, label: "Prezzi", description: "Sconti e condizioni" },
  { id: 6, label: "Testi", description: "Contenuti AI-assisted" },
  { id: 7, label: "Anteprima", description: "PDF e invio" },
];

export interface QuoteFormData {
  // Step 1
  clientId: string;
  clientData?: {
    companyName: string;
    contactName?: string;
    email?: string;
    phone?: string;
    vatNumber?: string;
  };

  // Step 2
  projectId?: string;
  projectTitle: string;
  projectObjective: string;
  projectTarget: string;
  projectMarkets: string[];
  projectDeadline?: string;

  // Step 3
  selectedPackageIds: string[];

  // Step 4
  variables: Record<string, number | string | boolean>;

  // Step 5
  discountPercent: number;
  discountAmount: number;
  urgencyMultiplier: number;
  managementFeePercent: number;
  vatRate: number;
  paymentTerms: string;
  validUntil?: string;

  // Step 6
  introText: string;
  scopeOfWork: string;
  timelineText: string;
  notes: string;
  internalNotes: string;
  legalClauseIds: string[];
}

const initialData: QuoteFormData = {
  clientId: "",
  projectTitle: "",
  projectObjective: "",
  projectTarget: "",
  projectMarkets: ["IT"],
  selectedPackageIds: [],
  variables: {},
  discountPercent: 0,
  discountAmount: 0,
  urgencyMultiplier: 1,
  managementFeePercent: 0,
  vatRate: 22,
  paymentTerms: "50% alla firma, 50% alla consegna",
  introText: "",
  scopeOfWork: "",
  timelineText: "",
  notes: "",
  internalNotes: "",
  legalClauseIds: [],
};

export default function NewQuotePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<QuoteFormData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdQuoteId, setCreatedQuoteId] = useState<string | null>(null);

  const updateFormData = useCallback((updates: Partial<QuoteFormData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  }, []);

  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, 7));
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1));

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore creazione preventivo");
      setCreatedQuoteId(data.id);
      router.push(`/quotes/${data.id}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Qualcosa è andato storto.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-yada-snow">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-6">
          <Link
            href="/quotes"
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft size={14} />
            Preventivi
          </Link>

          <div className="h-5 w-px bg-gray-200" />

          <div className="flex-1">
            <QuoteStepper
              steps={STEPS}
              currentStep={currentStep}
              onStepClick={(step) => step < currentStep && setCurrentStep(step)}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main form area */}
          <div className="lg:col-span-2">
            {currentStep === 1 && (
              <StepClient
                data={formData}
                onUpdate={updateFormData}
                onNext={nextStep}
              />
            )}
            {currentStep === 2 && (
              <StepProject
                data={formData}
                onUpdate={updateFormData}
                onNext={nextStep}
                onBack={prevStep}
              />
            )}
            {currentStep === 3 && (
              <StepPackages
                data={formData}
                onUpdate={updateFormData}
                onNext={nextStep}
                onBack={prevStep}
              />
            )}
            {currentStep === 4 && (
              <StepVariables
                data={formData}
                onUpdate={updateFormData}
                onNext={nextStep}
                onBack={prevStep}
              />
            )}
            {currentStep === 5 && (
              <StepPricing
                data={formData}
                onUpdate={updateFormData}
                onNext={nextStep}
                onBack={prevStep}
              />
            )}
            {currentStep === 6 && (
              <StepTexts
                data={formData}
                onUpdate={updateFormData}
                onNext={nextStep}
                onBack={prevStep}
              />
            )}
            {currentStep === 7 && (
              <StepPreview
                data={formData}
                onBack={prevStep}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
              />
            )}
          </div>

          {/* Sidebar info */}
          <div className="hidden lg:block">
            <div className="yada-card p-5 sticky top-6">
              <h3 className="font-display font-bold text-sm text-yada-obsidian mb-4">
                Riepilogo
              </h3>

              {formData.clientId ? (
                <div className="space-y-3 text-sm">
                  <InfoRow label="Cliente" value={formData.clientData?.companyName || "—"} />
                  <InfoRow label="Progetto" value={formData.projectTitle || "—"} />
                  <InfoRow
                    label="Pacchetti"
                    value={`${formData.selectedPackageIds.length} selezionati`}
                  />
                </div>
              ) : (
                <p className="text-xs text-gray-400">
                  Completa i passaggi per vedere il riepilogo.
                </p>
              )}

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                  <span>Step {currentStep} di {STEPS.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</div>
      <div className="text-sm font-medium text-yada-obsidian mt-0.5 truncate">{value}</div>
    </div>
  );
}
