import type { ReactNode } from "react";
import forestPhoto from "@/assets/onboarding-misty-forest.jpg";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="card-editorial overflow-hidden">
      <div className="grid items-center gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="relative h-44 w-full md:h-full md:min-h-[180px]">
          <img
            src={forestPhoto}
            alt="Sunlit forest ferns and morning mist"
            className="h-full w-full object-cover"
          />
          <div className="photo-scrim-dark absolute inset-0 opacity-30" />
        </div>
        <div className="p-6 md:py-8 md:pr-8">
          <h3 className="font-editorial text-2xl text-foreground">{title}</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
          {action ? <div className="mt-5">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}