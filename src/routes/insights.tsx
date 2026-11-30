import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { DemoModeNotice, WellnessDisclaimer } from "@/components/shared/DemoModeBanner";
import { RiskBadge } from "@/components/shared/RiskBadge";
import { mindWeatherApi } from "@/services/api/client";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights & History — Mind Weather" },
      { name: "description", content: "Review historical forecasts, actual reported stress outcomes, sleep, mood, and HRV trends." },
      { property: "og:title", content: "Insights & History — Mind Weather" },
      { property: "og:description", content: "Review historical forecasts, actual reported stress outcomes, sleep, mood, and HRV trends." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InsightsPage,
});

type RangeFilter = "7d" | "14d" | "30d";

function InsightsPage() {
  const [range, setRange] = useState<RangeFilter>("14d");
  const [summaryMode, setSummaryMode] = useState<"weekly" | "monthly">("weekly");

  const insightsQuery = useQuery({
    queryKey: ["insights"],
    queryFn: () => mindWeatherApi.getInsights(),
  });

  const data = insightsQuery.data;
  const fullHistory = data?.history ?? [];
  const sliceCount = range === "7d" ? 7 : range === "14d" ? 10 : fullHistory.length;
  const filteredHistory = fullHistory.slice(-sliceCount).map((pt) => ({
    ...pt,
    // Keep predicted index (0-100) and actual stress (1-10) on separate axes/labels
    predictedScaled10: Number((pt.predictedRiskIndex / 10).toFixed(1)),
  }));

  const activeSummary =
    summaryMode === "weekly" ? data?.weeklySummary : data?.monthlySummary;

  return (
    <AppShell>
      <div className="space-y-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-editorial text-3xl text-foreground sm:text-4xl">Insights &amp; History</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Compare past model forecasts against your actual reported stress outcomes, sleep, mood, and HRV.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Date range filter">
            {(["7d", "14d", "30d"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setRange(opt)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  range === opt
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-foreground hover:bg-secondary"
                }`}
              >
                {opt === "7d" ? "Last 7 entries" : opt === "14d" ? "Last 14 days" : "Full 30 days"}
              </button>
            ))}
          </div>
        </div>

        <DemoModeNotice />

        {insightsQuery.isLoading ? (
          <div className="space-y-4">
            <div className="card-editorial h-36 animate-pulse bg-secondary/40" />
            <div className="card-editorial h-72 animate-pulse bg-secondary/40" />
          </div>
        ) : insightsQuery.isError || !data || !activeSummary ? (
          <div className="card-editorial p-6 text-sm text-destructive">
            Unable to load historical insights.{" "}
            <button type="button" onClick={() => void insightsQuery.refetch()} className="underline">
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Weekly / Monthly Summary Band */}
            <section className="card-editorial p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-foreground">{activeSummary.periodLabel} Summary</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">{activeSummary.keyObservation}</p>
                </div>
                <div className="flex rounded-full border border-border bg-background p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setSummaryMode("weekly")}
                    className={`rounded-full px-3.5 py-1 font-medium transition-colors ${
                      summaryMode === "weekly" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                    }`}
                  >
                    Weekly
                  </button>
                  <button
                    type="button"
                    onClick={() => setSummaryMode("monthly")}
                    className={`rounded-full px-3.5 py-1 font-medium transition-colors ${
                      summaryMode === "monthly" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-xl bg-background/70 p-3.5">
                  <span className="text-[11px] text-muted-foreground">Avg Reported Stress</span>
                  <p className="mt-1 text-xl font-semibold text-foreground">{activeSummary.avgReportedStress} / 10</p>
                </div>
                <div className="rounded-xl bg-background/70 p-3.5">
                  <span className="text-[11px] text-muted-foreground">Avg Sleep</span>
                  <p className="mt-1 text-xl font-semibold text-foreground">{activeSummary.avgSleepHours}h</p>
                </div>
                <div className="rounded-xl bg-background/70 p-3.5">
                  <span className="text-[11px] text-muted-foreground">Avg Mood</span>
                  <p className="mt-1 text-xl font-semibold text-foreground">{activeSummary.avgMoodScore} / 10</p>
                </div>
                <div className="rounded-xl bg-background/70 p-3.5">
                  <span className="text-[11px] text-muted-foreground">Avg HRV</span>
                  <p className="mt-1 text-xl font-semibold text-foreground">
                    {activeSummary.avgHrvMs !== null ? `${activeSummary.avgHrvMs} ms` : "Unavailable"}
                  </p>
                </div>
                <div className="rounded-xl bg-background/70 p-3.5">
                  <span className="text-[11px] text-muted-foreground">Helpful Actions</span>
                  <p className="mt-1 text-xl font-semibold text-foreground">
                    {activeSummary.completedRecommendations} ({activeSummary.helpfulRatePercent}%)
                  </p>
                </div>
              </div>
            </section>

            {/* Predicted Forecast vs Actual Reported Stress Outcomes */}
            <section className="card-editorial p-6 sm:p-7">
              <div className="mb-5">
                <h2 className="text-base font-semibold text-foreground">
                  Previous Forecasts vs. Actual Reported Stress
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Dashed line shows past model-predicted risk (0–100 scaled to 10); solid markers show your actual
                  self-reported stress outcomes (1–10). Unlogged days remain blank.
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={filteredHistory} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "0.75rem",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="predictedScaled10"
                      name="Predicted Forecast (Model)"
                      stroke="var(--chart-1)"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="actualStressReported"
                      name="Actual Reported Stress (You)"
                      stroke="var(--chart-4)"
                      strokeWidth={2.5}
                      connectNulls={false}
                      dot={{ r: 4 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Sleep & Mood + HRV Trends */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="card-editorial p-6">
                <h2 className="text-base font-semibold text-foreground">Sleep &amp; Mood Trends</h2>
                <p className="mt-1 text-xs text-muted-foreground">Hours of sleep alongside daily mood score (1–10)</p>
                <div className="mt-5 h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredHistory} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <YAxis domain={[4, 10]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Line type="monotone" dataKey="sleepHours" name="Sleep (hrs)" stroke="var(--chart-1)" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="moodScore" name="Mood (/10)" stroke="var(--chart-3)" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="card-editorial p-6">
                <h2 className="text-base font-semibold text-foreground">HRV Trend (ms)</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Gaps indicate days where wearable HRV readings were unavailable.
                </p>
                <div className="mt-5 h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredHistory} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <YAxis domain={[50, 80]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="hrvMs"
                        name="Overnight HRV (ms)"
                        stroke="var(--chart-2)"
                        strokeWidth={2.5}
                        connectNulls={false}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>

            {/* Recommendation Effectiveness & Forecast History Table */}
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <section className="card-editorial p-6">
                <h2 className="text-base font-semibold text-foreground">Recommendation Effectiveness</h2>
                <p className="mt-1 text-xs text-muted-foreground">Completed actions vs. actions marked helpful</p>
                <div className="mt-5 h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.recommendationEffectiveness} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="factor" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar dataKey="completed" name="Completed" fill="var(--chart-2)" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="markedHelpful" name="Marked Helpful" fill="var(--chart-1)" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="card-editorial overflow-hidden p-6">
                <h2 className="text-base font-semibold text-foreground">Forecast vs. Outcome Log</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Predicted category kept separate from your actual reported outcome.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="py-2 pr-3 font-medium">Date</th>
                        <th className="py-2 pr-3 font-medium">Predicted</th>
                        <th className="py-2 pr-3 font-medium">Actual Stress</th>
                        <th className="py-2 font-medium">Sleep / HRV</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {[...filteredHistory].reverse().slice(0, 6).map((row) => (
                        <tr key={row.date}>
                          <td className="py-2.5 pr-3 font-medium text-foreground">{row.label}</td>
                          <td className="py-2.5 pr-3">
                            <RiskBadge category={row.predictedCategory} size="sm" />
                          </td>
                          <td className="py-2.5 pr-3 text-foreground">
                            {row.actualStressReported !== null ? `${row.actualStressReported} / 10` : "Not logged"}
                          </td>
                          <td className="py-2.5 text-muted-foreground">
                            {row.sleepHours !== null ? `${row.sleepHours}h` : "—"} ·{" "}
                            {row.hrvMs !== null ? `${row.hrvMs} ms` : "No HRV"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </>
        )}

        <WellnessDisclaimer />
      </div>
    </AppShell>
  );
}