import { Leaf, AlertCircle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DataOrigin, RiskCategory } from "@/services/api/types";

export function getRiskLabel(category: RiskCategory): string {
  if (category === "low") return "Low Risk";
  if (category === "moderate") return "Moderate Risk";
  return "Elevated Risk";
}

export function RiskBadge({
  category,
  size = "md",
  className,
}: {
  category: RiskCategory;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const styles: Record<RiskCategory, string> = {
    low: "bg-risk-low-bg text-risk-low border-risk-low/20",
    moderate: "bg-risk-moderate-bg text-risk-moderate border-risk-moderate/25",
    elevated: "bg-risk-high-bg text-risk-high border-risk-high/25",
  };
  const Icon = category === "low" ? Leaf : category === "moderate" ? AlertCircle : ShieldAlert;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        size === "sm" && "px-2.5 py-0.5 text-xs",
        size === "md" && "px-3 py-1 text-xs",
        size === "lg" && "px-3.5 py-1.5 text-sm",
        styles[category],
        className,
      )}
    >
      <Icon className={cn(size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5")} />
      {getRiskLabel(category)}
    </span>
  );
}

export function RiskIconCircle({
  category,
  size = "md",
}: {
  category: RiskCategory;
  size?: "sm" | "md" | "lg";
}) {
  const styles: Record<RiskCategory, string> = {
    low: "bg-risk-low-bg text-risk-low",
    moderate: "bg-risk-moderate-bg text-risk-moderate",
    elevated: "bg-risk-high-bg text-risk-high",
  };
  const sizes = {
    sm: "h-9 w-9",
    md: "h-12 w-12",
    lg: "h-16 w-16",
  };
  const iconSizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-7 w-7",
  };
  const Icon = category === "low" ? Leaf : category === "moderate" ? AlertCircle : ShieldAlert;

  return (
    <div className={cn("grid shrink-0 place-items-center rounded-full", styles[category], sizes[size])}>
      <Icon className={iconSizes[size]} />
    </div>
  );
}

export function DataOriginBadge({ origin }: { origin: DataOrigin }) {
  const config: Record<DataOrigin, { label: string; style: string }> = {
    measured: { label: "Measured", style: "bg-risk-low-bg text-risk-low" },
    estimated: { label: "Estimated", style: "bg-risk-moderate-bg text-risk-moderate" },
    unavailable: { label: "Unavailable", style: "bg-muted text-muted-foreground" },
  };
  const current = config[origin];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium", current.style)}>
      {current.label}
    </span>
  );
}