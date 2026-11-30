import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, SkipForward, ThumbsDown, ThumbsUp } from "lucide-react";
import ritualPhoto from "@/assets/prevention-morning-ritual.jpg";
import readingPhoto from "@/assets/recovery-reading.jpg";
import { AppShell } from "@/components/layout/AppShell";
import { DemoModeNotice } from "@/components/shared/DemoModeBanner";
import { EmptyState } from "@/components/shared/EmptyState";
import { mindWeatherApi } from "@/services/api/client";
import type { RecommendationHelpfulness, RecommendationStatus } from "@/services/api/types";
import { toast } from "sonner";

export const Route = createFileRoute("/prevention")({
  head: () => ({
    meta: [
      { title: "Prevention Plan — Mind Weather" },
      { name: "description", content: "Actionable preventive recommendations linked to your upcoming stress forecast factors." },
      { property: "og:title", content: "Prevention Plan — Mind Weather" },
      { property: "og:description", content: "Actionable preventive recommendations linked to your upcoming stress forecast factors." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PreventionPage,
});

type FilterTab = "all" | RecommendationStatus;

function PreventionPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterTab>("all");

  const recsQuery = useQuery({
    queryKey: ["recommendations"],
    queryFn: () => mindWeatherApi.getRecommendations(),
  });

  const feedbackMutation = useMutation({
    mutationFn: (payload: {
      recommendationId: string;
      status?: RecommendationStatus;
      helpfulness?: RecommendationHelpfulness;
    }) => mindWeatherApi.submitRecommendationFeedback(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      toast.success("Feedback recorded to improve future recommendations.");
    },
    onError: () => toast.error("Could not save feedback. Please try again."),
  });

  const items = recsQuery.data ?? [];
  const completedCount = items.filter((r) => r.status === "completed").length;
  const filtered = filter === "all" ? items : items.filter((r) => r.status === filter);

  return (
    <AppShell>
      <div className="space-y-7">
        {/* Header paired with recovery lifestyle photography */}
        <section className="card-editorial overflow-hidden">
          <div className="grid items-stretch lg:grid-cols-[minmax(0,1.25fr)_340px]">
            <div className="p-6 sm:p-8">
              <h1 className="font-editorial text-3xl text-foreground sm:text-4xl">Prevention Plan</h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Practical steps tailored to your upcoming 1–3 day forecast. Mark actions as completed or skipped and
                rate what actually helped so future plans adapt to your routine.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
                <div className="rounded-xl bg-secondary/70 px-4 py-2.5">
                  <span className="text-muted-foreground">Completed</span>
                  <p className="mt-0.5 text-base font-semibold text-foreground">
                    {completedCount} / {items.length}
                  </p>
                </div>
                <div className="rounded-xl bg-secondary/70 px-4 py-2.5">
                  <span className="text-muted-foreground">Focus Horizon</span>
                  <p className="mt-0.5 text-base font-semibold text-foreground">Next 72 Hours</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 bg-secondary/40 p-1.5">
              <div className="overflow-hidden rounded-xl">
                <img
                  src={ritualPhoto}
                  alt="Warm tea and open journal on sunlit wood"
                  className="h-full min-h-[160px] w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-xl">
                <img
                  src={readingPhoto}
                  alt="Calm reading corner in natural afternoon sunlight"
                  className="h-full min-h-[160px] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <DemoModeNotice />

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter recommendations">
          {(["all", "pending", "completed", "skipped"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition-colors ${
                filter === tab
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {recsQuery.isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-editorial h-36 animate-pulse bg-secondary/40" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No actions in this view"
            description="No recommendations match this filter right now. Switch back to All to see your active prevention plan."
            action={
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="rounded-full bg-primary px-5 py-2 text-xs font-medium text-primary-foreground"
              >
                Show all actions
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((rec) => {
              const isDone = rec.status === "completed";
              const isSkipped = rec.status === "skipped";
              return (
                <article key={rec.id} className="card-editorial p-5 sm:p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium text-accent-foreground">
                          Addresses: {rec.targetFactor}
                        </span>
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {rec.suggestedTime} ({rec.estimatedDuration})
                        </span>
                        {isDone ? (
                          <span className="rounded-full bg-risk-low-bg px-2.5 py-0.5 font-medium text-risk-low">
                            Completed
                          </span>
                        ) : isSkipped ? (
                          <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-muted-foreground">
                            Skipped
                          </span>
                        ) : null}
                      </div>

                      <h2 className={`text-lg font-semibold text-foreground ${isDone ? "line-through opacity-70" : ""}`}>
                        {rec.title}
                      </h2>
                      <p className="text-sm text-foreground/85">{rec.description}</p>
                      <p className="rounded-xl bg-secondary/55 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                        <strong className="font-medium text-foreground">Why recommended:</strong> {rec.whyRecommended}
                      </p>
                    </div>

                    {/* Controls: Status + Helpfulness */}
                    <div className="flex shrink-0 flex-col gap-2.5 lg:items-end">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            feedbackMutation.mutate({
                              recommendationId: rec.id,
                              status: isDone ? "pending" : "completed",
                            })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                            isDone
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-background text-foreground hover:bg-secondary"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isDone ? "Completed" : "Mark Completed"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            feedbackMutation.mutate({
                              recommendationId: rec.id,
                              status: isSkipped ? "pending" : "skipped",
                            })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                            isSkipped
                              ? "bg-secondary text-foreground"
                              : "border border-border bg-background text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <SkipForward className="h-3.5 w-3.5" />
                          {isSkipped ? "Skipped" : "Skip"}
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-muted-foreground">Feedback:</span>
                        <button
                          type="button"
                          onClick={() =>
                            feedbackMutation.mutate({
                              recommendationId: rec.id,
                              helpfulness: rec.helpfulness === "helpful" ? null : "helpful",
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors ${
                            rec.helpfulness === "helpful"
                              ? "bg-risk-low-bg font-medium text-risk-low"
                              : "border border-border bg-background text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                          Helpful
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            feedbackMutation.mutate({
                              recommendationId: rec.id,
                              helpfulness: rec.helpfulness === "not_helpful" ? null : "not_helpful",
                            })
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors ${
                            rec.helpfulness === "not_helpful"
                              ? "bg-risk-high-bg font-medium text-risk-high"
                              : "border border-border bg-background text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <ThumbsDown className="h-3 w-3" />
                          Not helpful
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}