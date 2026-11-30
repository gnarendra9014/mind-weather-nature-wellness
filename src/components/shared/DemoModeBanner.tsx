import { Info } from "lucide-react";
import { apiConfig } from "@/services/api/config";

export function DemoModeNotice() {
  if (!apiConfig.useMockApi) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/70 px-4 py-2.5 text-xs text-muted-foreground">
      <div className="flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span>
          <strong className="font-medium text-foreground">Demo Preview Data:</strong>{" "}
          Showing labelled mock API responses. Connect your Python FastAPI prediction engine via{" "}
          <code className="rounded bg-background px-1 py-0.5 text-[11px]">VITE_API_BASE_URL</code>{" "}
          for live personalized forecasts.
        </span>
      </div>
    </div>
  );
}

export function WellnessDisclaimer() {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      Mind Weather provides personal pattern forecasting and preventive wellness guidance. It is not a medical
      diagnostic tool and does not replace professional healthcare advice.
    </p>
  );
}