import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import lakePhoto from "@/assets/baseline-alpine-lake.jpg";
import { AppShell } from "@/components/layout/AppShell";
import { DemoModeNotice } from "@/components/shared/DemoModeBanner";
import { DataOriginBadge } from "@/components/shared/RiskBadge";
import { mindWeatherApi } from "@/services/api/client";

export const Route = createFileRoute("/baseline")({
  head: () => ({
    meta: [
      { title: "Personal Baseline — Mind Weather" },
      { name: "description", content: "Compare your learned sleep, HRV, mood, activity, stress, and workload baseline with recent measurements." },
      { property: "og:title", content: "Personal Baseline — Mind Weather" },
      { property: "og:description", content: "Compare your learned sleep, HRV, mood, activity, stress, and workload baseline with recent measurements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BaselinePage,
});

function BaselinePage() {
  const baselineQuery = useQuery({ queryKey: ["baseline"], queryFn: () => mindWeatherApi.getBaseline() });
  const data = baselineQuery.data;
  const progressPct = data
    ? Math.min(100, Math.round((data.daysObserved / data.recommendedDaysForMaturity) * 100))
    : 0;

  const chartData = (data?.metrics ?? []).map((m) => ({
    name: m.key.toUpperCase(),
    Baseline: 100,
    Recent: m.baselineNumeric > 0 ? Math.round((m.recentNumeric / m.baselineNumeric) * 100) : 0,
  }));

  return (
    <AppShell>
      <div className="space-y-7">
        {/* Nature Header Strip paired sparingly beside analytics */}
        <section className="card-editorial overflow-hidden">
          <div className="grid items-stretch lg:grid-cols-[minmax(0,1.25fr)_320px]">
            <div className="p-6 sm:p-8">
              <h1 className="font-editorial text-3xl text-foreground sm:text-4xl">Personal Baseline</h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Mind Weather learns what steadiness looks like for you personally. Instead of comparing you to generic
                averages, forecasts measure how recent days shift away from your own norm.
              </p>

              {data ? (
                <div className="mt-6 rounded-2xl bg-secondary/65 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      Baseline Calibration: {data.daysObserved} of {data.recommendedDaysForMaturity} days observed
                    </span>
                    <span className="font-semibold text-primary">{progressPct}%</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-background">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Baseline learning improves continuously as more daily check-ins and optional wearable readings are
                    recorded.
                  </p>
                </div>
              ) : null}
            </div>

            <div className="relative min-h-[190px] w-full">
              <img
                src={lakePhoto}
                alt="Tranquil alpine lake reflecting evergreen mountains"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        <DemoModeNotice />

        {baselineQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="card-editorial h-40 animate-pulse bg-secondary/40" />
            ))}
          </div>
        ) : baselineQuery.isError || !data ? (
          <div className="card-editorial p-6 text-sm text-destructive">
            Could not load personal baseline metrics.{" "}
            <button type="button" onClick={() => void baselineQuery.refetch()} className="underline">
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* 6 Baseline Metric Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.metrics.map((metric) => {
                const badgeTone =
                  metric.deviationStatus === "aligned"
                    ? "bg-risk-low-bg text-risk-low"
                    : metric.deviationStatus === "watch"
                      ? "bg-risk-moderate-bg text-risk-moderate"
                      : "bg-risk-high-bg text-risk-high";

                return (
                  <article key={metric.key} className="card-editorial flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-sm font-semibold text-foreground">{metric.label}</h2>
                        <DataOriginBadge origin={metric.dataOrigin} />
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-background/70 p-3">
                        <div>
                          <span className="text-[11px] text-muted-foreground">Personal Baseline</span>
                          <p className="mt-0.5 text-sm font-semibold text-foreground">{metric.baselineValue}</p>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground">Recent (7d)</span>
                          <p className="mt-0.5 text-sm font-semibold text-foreground">{metric.recentValue}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Deviation</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeTone}`}>
                        {metric.deviationLabel}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Baseline vs Recent Comparison Chart */}
            <section className="card-editorial p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-foreground">Recent 7 Days vs. Personal Baseline (%)</h2>
                  <p className="text-xs text-muted-foreground">
                    100% represents your learned baseline for each metric; shifts above or below highlight deviations.
                  </p>
                </div>
                <Link
                  to="/check-ins"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary"
                >
                  Add Today&apos;s Check-in
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                    <YAxis domain={[0, 145]} unit="%" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "0.75rem",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="Baseline" fill="var(--chart-2)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="Recent" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}