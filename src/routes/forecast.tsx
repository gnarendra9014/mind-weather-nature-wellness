import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Calendar, HelpCircle, TrendingDown, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { DemoModeNotice, WellnessDisclaimer } from "@/components/shared/DemoModeBanner";
import { DataOriginBadge, getRiskLabel, RiskBadge, RiskIconCircle } from "@/components/shared/RiskBadge";
import { mindWeatherApi } from "@/services/api/client";

export const Route = createFileRoute("/forecast")({
  validateSearch: (search: Record<string, unknown>): { date?: string } => ({
    ...(typeof search["date"] === "string" ? { date: search["date"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Stress Forecast — Mind Weather" },
      { name: "description", content: "Inspect your 1–3 day stress forecast, contributing factors, model explanations, and historical context." },
      { property: "og:title", content: "Stress Forecast — Mind Weather" },
      { property: "og:description", content: "Inspect your 1–3 day stress forecast, contributing factors, model explanations, and historical context." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ForecastPage,
});

function ForecastPage() {
  const search = Route.useSearch();
  const forecastQuery = useQuery({ queryKey: ["forecast"], queryFn: () => mindWeatherApi.getForecast() });
  const days = forecastQuery.data?.days ?? [];
  const [selectedDate, setSelectedDate] = useState<string>(search.date ?? "");

  useEffect(() => {
    if (search.date) {
      setSelectedDate(search.date);
    } else if (!selectedDate && days[0]) {
      setSelectedDate(days[0].date);
    }
  }, [search.date, days, selectedDate]);

  const selectedDay = days.find((d) => d.date === selectedDate) ?? days[0];

  return (
    <AppShell>
      <div className="space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl text-foreground sm:text-4xl">Stress Forecast</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Select any date across your 1–3 day horizon to inspect model explanations and contributing signals.
            </p>
          </div>
          {forecastQuery.data ? (
            <span className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-muted-foreground">
              Engine: {forecastQuery.data.modelVersion}
            </span>
          ) : null}
        </div>

        <DemoModeNotice />

        {forecastQuery.isLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-editorial h-36 animate-pulse bg-secondary/40" />
            ))}
          </div>
        ) : forecastQuery.isError || !selectedDay ? (
          <div className="card-editorial p-6 text-sm text-destructive">
            Failed to load forecast data.{" "}
            <button type="button" onClick={() => void forecastQuery.refetch()} className="underline">
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* 3-Day Selectable Cards */}
            <div className="grid gap-4 md:grid-cols-3" role="tablist" aria-label="Forecast dates">
              {days.map((day) => {
                const isSelected = day.date === selectedDay.date;
                const isIncrease = day.deltaVsBaselinePercent > 0;
                return (
                  <button
                    key={day.date}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedDate(day.date)}
                    className={`card-editorial p-5 text-left transition-all ${
                      isSelected
                        ? "ring-2 ring-primary"
                        : "hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {day.dayLabel} · {day.date}
                      </span>
                      <RiskIconCircle category={day.riskCategory} size="sm" />
                    </div>
                    <p className="font-editorial mt-3 text-2xl text-foreground">
                      {getRiskLabel(day.riskCategory)}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isIncrease ? "text-risk-high" : "text-risk-low"
                        }`}
                      >
                        {isIncrease ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                        {isIncrease ? "+" : ""}
                        {day.deltaVsBaselinePercent}% vs baseline
                      </span>
                      <span className="text-muted-foreground">
                        {day.predictedProbability !== undefined
                          ? `${Math.round(day.predictedProbability * 100)}% likelihood`
                          : "Probability unavailable"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3-Day Trajectory Chart (Clean, no background photo) */}
            <section className="card-editorial p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-foreground">3-Day Forecast Trajectory</h2>
                  <p className="text-xs text-muted-foreground">
                    Relative stress risk index returned by the forecasting service (0–100 scale)
                  </p>
                </div>
              </div>
              <div className="mt-5 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={days} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="forecastDetailFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.32} />
                        <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        borderColor: "var(--border)",
                        borderRadius: "0.75rem",
                        fontSize: "12px",
                      }}
                      formatter={(value: number) => [`${value} / 100`, "Risk Index"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="riskIndex"
                      stroke="var(--chart-1)"
                      strokeWidth={2.5}
                      fill="url(#forecastDetailFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Selected Day Deep-Dive */}
            <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
              <div className="card-editorial space-y-5 p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Selected Forecast · {selectedDay.date}
                    </p>
                    <h2 className="font-editorial mt-1 text-3xl text-foreground">
                      {selectedDay.dayLabel}: {getRiskLabel(selectedDay.riskCategory)}
                    </h2>
                  </div>
                  <RiskBadge category={selectedDay.riskCategory} size="lg" />
                </div>

                <div className="grid gap-3 rounded-2xl bg-secondary/55 p-4 sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-muted-foreground">Backend Stress Likelihood</span>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {selectedDay.predictedProbability !== undefined
                        ? `${Math.round(selectedDay.predictedProbability * 100)}%`
                        : "Not supplied for this horizon"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Change vs. Personal Baseline</span>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {selectedDay.deltaVsBaselinePercent > 0 ? "+" : ""}
                      {selectedDay.deltaVsBaselinePercent}%
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground">Model-Generated Explanation</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {selectedDay.modelExplanation}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground">Historical Context</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {selectedDay.historicalContext}
                  </p>
                </div>

                {selectedDay.uncertaintyNote ? (
                  <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/70 px-4 py-3 text-xs text-muted-foreground">
                    <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>
                      <strong className="font-medium text-foreground">Uncertainty &amp; Completeness:</strong>{" "}
                      {selectedDay.uncertaintyNote}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Uncertainty interval is not currently supplied by the backend for {selectedDay.date}.
                  </p>
                )}

                <div className="pt-2">
                  <Link
                    to="/prevention"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    View Preventive Actions for {selectedDay.dayLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Factor Breakdown */}
              <div className="card-editorial p-6 sm:p-7">
                <h3 className="text-base font-semibold text-foreground">Contributing Factors</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Measured readings are separated from estimated or unavailable inputs.
                </p>
                <div className="mt-5 space-y-3.5">
                  {selectedDay.contributingFactors.map((factor) => (
                    <div key={factor.id} className="rounded-xl border border-border bg-background/60 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">{factor.label}</span>
                        <DataOriginBadge origin={factor.dataOrigin} />
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">{factor.summary}</p>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">
                          Recent: <strong className="text-foreground">{factor.recentValue}</strong>
                        </span>
                        <span
                          className={`capitalize font-medium ${
                            factor.impactDirection === "elevating"
                              ? "text-risk-high"
                              : factor.impactDirection === "protective"
                                ? "text-risk-low"
                                : "text-muted-foreground"
                          }`}
                        >
                          {factor.impactDirection} ({factor.impactMagnitude})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        <WellnessDisclaimer />
      </div>
    </AppShell>
  );
}