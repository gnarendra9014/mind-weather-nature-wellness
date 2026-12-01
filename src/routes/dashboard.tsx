import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  BedDouble,
  Briefcase,
  CheckCircle2,
  Circle,
  Heart,
  Smile,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import sproutPhoto from "@/assets/dashboard-botanical-sprout.jpg";
import lakePhoto from "@/assets/baseline-alpine-lake.jpg";
import ritualPhoto from "@/assets/prevention-morning-ritual.jpg";
import { AppShell } from "@/components/layout/AppShell";
import { DemoModeNotice, WellnessDisclaimer } from "@/components/shared/DemoModeBanner";
import { DataOriginBadge, getRiskLabel, RiskIconCircle } from "@/components/shared/RiskBadge";
import { useAppContext } from "@/context/AppContext";
import { mindWeatherApi } from "@/services/api/client";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Mind Weather" },
      { name: "description", content: "Daily stress forecast overview, 3-day outlook, personal baseline, and prevention actions." },
      { property: "og:title", content: "Dashboard — Mind Weather" },
      { property: "og:description", content: "Daily stress forecast overview, 3-day outlook, personal baseline, and prevention actions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAppContext();
  const queryClient = useQueryClient();
  const firstName = (user?.name ?? "Sarah").split(" ")[0] ?? "Sarah";

  const forecastQuery = useQuery({ queryKey: ["forecast"], queryFn: () => mindWeatherApi.getForecast() });
  const baselineQuery = useQuery({ queryKey: ["baseline"], queryFn: () => mindWeatherApi.getBaseline() });
  const recsQuery = useQuery({ queryKey: ["recommendations"], queryFn: () => mindWeatherApi.getRecommendations() });

  const toggleRecMutation = useMutation({
    mutationFn: (args: { id: string; completed: boolean }) =>
      mindWeatherApi.submitRecommendationFeedback({
        recommendationId: args.id,
        status: args.completed ? "completed" : "pending",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      toast.success("Prevention plan updated.");
    },
  });

  const markAllDone = async () => {
    const pending = (recsQuery.data ?? []).slice(0, 3).filter((r) => r.status !== "completed");
    if (pending.length === 0) {
      toast.info("All highlighted prevention actions are already completed.");
      return;
    }
    await Promise.all(
      pending.map((r) =>
        mindWeatherApi.submitRecommendationFeedback({ recommendationId: r.id, status: "completed" }),
      ),
    );
    void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    toast.success("Marked today's highlighted actions as done.");
  };

  const forecastDays = forecastQuery.data?.days ?? [];
  const primaryForecast = forecastDays[0];
  const topRecommendations = (recsQuery.data ?? []).slice(0, 3);
  const baselineMetrics = baselineQuery.data?.metrics ?? [];

  return (
    <AppShell>
      <div className="space-y-7">
        {/* Header & Quick Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-editorial text-3xl text-foreground sm:text-4xl">
              Good morning, {firstName}!
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Here is your personalized stress forecast and prevention overview for today.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/check-ins"
              search={{ tab: "mood" }}
              className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Record mood
            </Link>
            <Link
              to="/check-ins"
              search={{ tab: "stress" }}
              className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Record stress
            </Link>
            <Link
              to="/check-ins"
              search={{ tab: "sleep" }}
              className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Add sleep
            </Link>
            <Link
              to="/prevention"
              className="inline-flex items-center rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Prevention plan
            </Link>
          </div>
        </div>

        <DemoModeNotice />

        {/* A. Stress Forecast Summary Card with subtle nature photo */}
        {forecastQuery.isLoading ? (
          <div className="card-editorial h-56 animate-pulse bg-secondary/50" />
        ) : forecastQuery.isError || !primaryForecast ? (
          <div className="card-editorial p-6 text-sm text-destructive">
            Unable to load forecast overview.{" "}
            <button type="button" onClick={() => void forecastQuery.refetch()} className="underline">
              Try again
            </button>
          </div>
        ) : (
          <section className="card-editorial relative overflow-hidden">
            <img
              src={sproutPhoto}
              alt="Sunlit green botanical sprout in warm morning light"
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-right opacity-85 sm:w-3/5"
            />
            <div className="photo-blend-right pointer-events-none absolute inset-0" />
            <div className="relative z-10 p-6 sm:p-8">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <span>Stress Forecast</span>
                <ArrowRight className="h-3.5 w-3.5" />
                <span className="text-xs">{primaryForecast.date}</span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <RiskIconCircle category={primaryForecast.riskCategory} size="lg" />
                <div>
                  <h2 className="font-editorial text-3xl text-foreground sm:text-4xl">
                    {getRiskLabel(primaryForecast.riskCategory)}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    for {primaryForecast.dayLabel.toLowerCase()}
                    {primaryForecast.predictedProbability !== undefined
                      ? ` · ${Math.round(primaryForecast.predictedProbability * 100)}% model likelihood`
                      : ""}
                  </p>
                </div>
              </div>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/85">
                {primaryForecast.shortExplanation}
              </p>

              <div className="mt-6">
                <Link
                  to="/forecast"
                  search={{ date: primaryForecast.date }}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  View Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* B. Upcoming 3-Day Forecast Cards + Smooth Chart */}
        <section className="card-editorial p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-foreground">Your 3-Day Forecast</h2>
            <Link
              to="/forecast"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View Full Forecast
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {forecastDays.map((day) => {
              const isIncrease = day.deltaVsBaselinePercent > 0;
              return (
                <Link
                  key={day.date}
                  to="/forecast"
                  search={{ date: day.date }}
                  className="group rounded-2xl border border-border bg-background/60 p-4 transition-colors hover:border-primary/40 hover:bg-secondary/50"
                >
                  <div className="flex items-center gap-3">
                    <RiskIconCircle category={day.riskCategory} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        {day.dayLabel} · {day.date.slice(5)}
                      </p>
                      <p className="font-semibold text-foreground">{getRiskLabel(day.riskCategory)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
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
                        ? `${Math.round(day.predictedProbability * 100)}%`
                        : "Score pending"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-5 h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastDays} margin={{ top: 10, right: 16, left: 16, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashForecastFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="dayLabel"
                  interval={0}
                  padding={{ left: 32, right: 32 }}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`${value} / 100`, "Forecast Risk Index"]}
                />
                <Area
                  type="monotone"
                  dataKey="riskIndex"
                  stroke="var(--chart-1)"
                  strokeWidth={2.2}
                  fill="url(#dashForecastFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* D & E. Personal Baseline + Prevention Plan Photographic Cards */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Personal Baseline Card */}
          <section className="card-editorial relative overflow-hidden">
            <img
              src={lakePhoto}
              alt="Calm alpine lake and pine forest in soft morning daylight"
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/5 object-cover object-right opacity-85"
            />
            <div className="photo-blend-right pointer-events-none absolute inset-0" />
            <div className="relative z-10 flex h-full flex-col justify-between p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Personal Baseline</h2>
                  <p className="text-xs text-muted-foreground">
                    Learned from {baselineQuery.data?.daysObserved ?? 34} days of personal records
                  </p>
                </div>
                <Link
                  to="/baseline"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm hover:bg-card"
                >
                  View Details
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <dl className="mt-5 max-w-[260px] space-y-3 text-sm">
                {[
                  { key: "sleep", icon: BedDouble, label: "Sleep" },
                  { key: "hrv", icon: Heart, label: "HRV" },
                  { key: "mood", icon: Smile, label: "Mood" },
                  { key: "activity", icon: Activity, label: "Activity" },
                  { key: "workload", icon: Briefcase, label: "Workload" },
                ].map(({ key, icon: Icon, label }) => {
                  const metric = baselineMetrics.find((m) => m.key === key);
                  return (
                    <div key={key} className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-muted-foreground">
                        <Icon className="h-4 w-4 text-primary" />
                        <span>{label}</span>
                      </dt>
                      <dd className="font-medium text-foreground">{metric?.baselineValue ?? "—"}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </section>

          {/* Prevention Plan Card */}
          <section className="card-editorial relative overflow-hidden">
            <img
              src={ritualPhoto}
              alt="Morning tea, open journal, and knit throw in warm sunlight"
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/5 object-cover object-right opacity-85"
            />
            <div className="photo-blend-right pointer-events-none absolute inset-0" />
            <div className="relative z-10 flex h-full flex-col justify-between p-6">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Prevention Plan</h2>
                <p className="text-xs text-muted-foreground">Your personalized actions ahead of Day 2 load</p>

                <ul className="mt-5 max-w-xs space-y-3">
                  {topRecommendations.map((rec) => {
                    const done = rec.status === "completed";
                    return (
                      <li key={rec.id}>
                        <button
                          type="button"
                          onClick={() => toggleRecMutation.mutate({ id: rec.id, completed: !done })}
                          className="flex w-full items-start gap-2.5 text-left text-sm text-foreground transition-opacity hover:opacity-80"
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                          )}
                          <span className={done ? "line-through opacity-60" : ""}>{rec.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void markAllDone()}
                  className="inline-flex items-center rounded-full bg-primary px-5 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Mark All as Done
                </button>
                <Link to="/prevention" className="text-xs font-medium text-foreground underline-offset-4 hover:underline">
                  Open full plan
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* C. Contributing Factors */}
        {primaryForecast ? (
          <section className="card-editorial p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Contributing Factors</h2>
                <p className="text-xs text-muted-foreground">
                  Signals shaping {primaryForecast.dayLabel.toLowerCase()}&apos;s outlook, with measured vs. estimated
                  provenance
                </p>
              </div>
              <Link to="/forecast" className="text-xs font-medium text-primary hover:underline">
                Inspect all 3 days
              </Link>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {primaryForecast.contributingFactors.map((factor) => (
                <div key={factor.id} className="rounded-2xl border border-border bg-background/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{factor.label}</h3>
                    <DataOriginBadge origin={factor.dataOrigin} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{factor.summary}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
                    <span>Recent: <strong className="text-foreground">{factor.recentValue}</strong></span>
                    <span>Baseline: {factor.baselineValue}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <WellnessDisclaimer />
      </div>
    </AppShell>
  );
}