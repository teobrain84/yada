import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

const MICROCOPY: Record<string, { title: string; subtitle: string }> = {
  quotes: {
    title: "Nessun preventivo. Ancora.",
    subtitle: "Crea il primo e fagli fare una buona impressione.",
  },
  clients: {
    title: "Nessun cliente registrato.",
    subtitle: "Inizia aggiungendo il primo. Non morderà.",
  },
  services: {
    title: "Il listino è vuoto.",
    subtitle: "Aggiungi i tuoi servizi e le formule prezzo.",
  },
  packages: {
    title: "Nessun pacchetto configurato.",
    subtitle: "Crea bundle intelligenti dai tuoi servizi.",
  },
  search: {
    title: "Nulla corrisponde alla ricerca.",
    subtitle: "Prova con altri termini. O scrivi meglio.",
  },
  generic: {
    title: "Niente qui.",
    subtitle: "Comincia tu.",
  },
};

interface EmptyStateProps {
  type?: keyof typeof MICROCOPY;
  title?: string;
  subtitle?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  type = "generic",
  title,
  subtitle,
  icon: Icon,
  action,
  className,
}: EmptyStateProps) {
  const copy = MICROCOPY[type] || MICROCOPY.generic;
  const displayTitle = title || copy.title;
  const displaySubtitle = subtitle || copy.subtitle;

  return (
    <div className={cn("empty-state", className)}>
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
          <Icon size={24} className="text-gray-300" />
        </div>
      )}

      <div className="text-4xl mb-4">🫙</div>

      <h3 className="font-display font-bold text-base text-yada-obsidian mb-2">
        {displayTitle}
      </h3>
      <p className="text-sm text-gray-400 max-w-xs mx-auto leading-relaxed mb-6">
        {displaySubtitle}
      </p>

      {action && action}
    </div>
  );
}
