import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  CATEGORY_LABELS,
  CHECKIN_TABS,
  VALID_TABS,
  formatCheckInSummary,
} from "@/components/check-ins/checkInMeta";
import {
  FoodHabitsFields,
  HydrationFields,
  MindfulnessFields,
} from "@/components/check-ins/ExtraCheckInFields";
import {
  ScreenTimeFields,
  SocialConnectionFields,
} from "@/components/check-ins/MoreCheckInFields";
import { mindWeatherApi } from "@/services/api/client";
import type { CheckInCategory, CheckInEntry } from "@/services/api/types";
import { toast } from "sonner";

const EMOTIONAL_STATES = ["Calm & clear", "Focused", "Neutral", "Restless", "Fatigued", "Tense"];
const STRESS_TRIGGERS = [
  "Upcoming deadlines",
  "Back-to-back meetings",
  "Short sleep",
  "Heavy workload",
  "Personal commitments",
  "Screen fatigue",
];

export const Route = createFileRoute("/check-ins")({
  validateSearch: (search: Record<string, unknown>): { tab?: CheckInCategory } => {
    const raw = search["tab"];
    if (typeof raw === "string" && VALID_TABS.includes(raw as CheckInCategory)) {
      return { tab: raw as CheckInCategory };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Daily Check-ins — Mind Weather" },
      { name: "description", content: "Log daily mood, stress, sleep, activity, food habits, hydration, mindfulness, screen time, and social connection to refine your personal stress baseline." },
      { property: "og:title", content: "Daily Check-ins — Mind Weather" },
      { property: "og:description", content: "Log daily mood, stress, sleep, activity, food habits, hydration, mindfulness, screen time, and social connection to refine your personal stress baseline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckInsPage,
});

function CheckInsPage() {
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<CheckInCategory>(search.tab ?? "mood");
  const [historyFilter, setHistoryFilter] = useState<"all" | CheckInCategory>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Form state across the 4 check-in categories
  const [moodScore, setMoodScore] = useState(7);
  const [energyLevel, setEnergyLevel] = useState(7);
  const [emotionalState, setEmotionalState] = useState("Calm & clear");

  const [stressLevel, setStressLevel] = useState(4);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);

  const [sleepHours, setSleepHours] = useState("7.5");
  const [sleepQuality, setSleepQuality] = useState(8);
  const [bedtime, setBedtime] = useState("22:45");
  const [wakeTime, setWakeTime] = useState("06:30");

  const [activityType, setActivityType] = useState("Brisk Walk");
  const [durationMinutes, setDurationMinutes] = useState("35");
  const [intensity, setIntensity] = useState<"light" | "moderate" | "vigorous">("moderate");

  const [mealQuality, setMealQuality] = useState(7);
  const [mealsLogged, setMealsLogged] = useState<string[]>(["Breakfast", "Lunch"]);
  const [foodHabits, setFoodHabits] = useState<string[]>(["Whole foods"]);

  const [waterGlasses, setWaterGlasses] = useState("7");
  const [caffeineCups, setCaffeineCups] = useState("2");
  const [hydrationFeeling, setHydrationFeeling] = useState<"dehydrated" | "light" | "hydrated" | "optimal">("hydrated");

  const [mindfulnessPractice, setMindfulnessPractice] = useState("Deep breathing");
  const [mindfulnessMinutes, setMindfulnessMinutes] = useState("10");
  const [calmnessAfter, setCalmnessAfter] = useState(8);

  const [screenHours, setScreenHours] = useState("6");
  const [lateNightScreen, setLateNightScreen] = useState(false);
  const [digitalFatigue, setDigitalFatigue] = useState(4);

  const [socialType, setSocialType] = useState("Close friends");
  const [socialMinutes, setSocialMinutes] = useState("45");
  const [connectionQuality, setConnectionQuality] = useState(8);

  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (search.tab) setActiveTab(search.tab);
  }, [search.tab]);

  const checkInsQuery = useQuery({
    queryKey: ["checkins"],
    queryFn: () => mindWeatherApi.getCheckIns(),
  });

  const saveMutation = useMutation({
    mutationFn: async (entry: Omit<CheckInEntry, "id">) => {
      if (editingId) {
        return mindWeatherApi.updateCheckIn({ ...entry, id: editingId });
      }
      return mindWeatherApi.createCheckIn(entry);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["checkins"] });
      void queryClient.invalidateQueries({ queryKey: ["baseline"] });
      toast.success(editingId ? "Check-in updated." : "Check-in saved to your personal log.");
      setEditingId(null);
      setNotes("");
      setSelectedTriggers([]);
      setFormError(null);
    },
    onError: () => toast.error("Unable to save check-in."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mindWeatherApi.deleteCheckIn(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["checkins"] });
      toast.success("Check-in entry removed.");
    },
  });

  const toggleTrigger = (trigger: string) => {
    setSelectedTriggers((prev) =>
      prev.includes(trigger) ? prev.filter((t) => t !== trigger) : [...prev, trigger],
    );
  };

  const toggleSelection = (setter: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setter((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const base: Omit<CheckInEntry, "id"> = {
      category: activeTab,
      recordedAt: new Date().toISOString(),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    if (activeTab === "mood") {
      if (!emotionalState.trim()) {
        setFormError("Please select or enter an emotional state.");
        return;
      }
      saveMutation.mutate({ ...base, moodScore, energyLevel, emotionalState: emotionalState.trim() });
      return;
    }

    if (activeTab === "stress") {
      if (stressLevel < 1 || stressLevel > 10) {
        setFormError("Stress level must be between 1 and 10.");
        return;
      }
      saveMutation.mutate({ ...base, stressLevel, triggers: selectedTriggers });
      return;
    }

    if (activeTab === "sleep") {
      const parsedHours = Number(sleepHours);
      if (!Number.isFinite(parsedHours) || parsedHours < 0.5 || parsedHours > 18) {
        setFormError("Enter a realistic sleep duration between 0.5 and 18 hours.");
        return;
      }
      saveMutation.mutate({ ...base, sleepHours: parsedHours, sleepQuality, bedtime, wakeTime });
      return;
    }

    if (activeTab === "food") {
      if (mealQuality < 1 || mealQuality > 10) {
        setFormError("Meal balance score must be between 1 and 10.");
        return;
      }
      if (mealsLogged.length === 0 && foodHabits.length === 0) {
        setFormError("Select at least one meal or eating pattern.");
        return;
      }
      saveMutation.mutate({ ...base, mealQuality, mealsLogged, foodHabits });
      return;
    }

    if (activeTab === "hydration") {
      const parsedWater = Number(waterGlasses);
      const parsedCaffeine = Number(caffeineCups);
      if (!Number.isFinite(parsedWater) || parsedWater < 0 || parsedWater > 25) {
        setFormError("Enter a water intake between 0 and 25 glasses.");
        return;
      }
      if (!Number.isFinite(parsedCaffeine) || parsedCaffeine < 0 || parsedCaffeine > 12) {
        setFormError("Enter a caffeine intake between 0 and 12 cups.");
        return;
      }
      saveMutation.mutate({
        ...base,
        waterGlasses: parsedWater,
        caffeineCups: parsedCaffeine,
        hydrationFeeling,
      });
      return;
    }

    if (activeTab === "mindfulness") {
      const parsedMinutes = Number(mindfulnessMinutes);
      if (!mindfulnessPractice.trim()) {
        setFormError("Please select a mindfulness practice.");
        return;
      }
      if (!Number.isFinite(parsedMinutes) || parsedMinutes < 1 || parsedMinutes > 240) {
        setFormError("Duration must be between 1 and 240 minutes.");
        return;
      }
      saveMutation.mutate({
        ...base,
        mindfulnessPractice: mindfulnessPractice.trim(),
        mindfulnessMinutes: parsedMinutes,
        calmnessAfter,
      });
      return;
    }

    if (activeTab === "screen") {
      const parsedHours = Number(screenHours);
      if (!Number.isFinite(parsedHours) || parsedHours < 0 || parsedHours > 24) {
        setFormError("Enter daily screen time between 0 and 24 hours.");
        return;
      }
      saveMutation.mutate({
        ...base,
        screenHours: parsedHours,
        lateNightScreen,
        digitalFatigue,
      });
      return;
    }

    if (activeTab === "social") {
      const parsedMinutes = Number(socialMinutes);
      if (!socialType.trim()) {
        setFormError("Please select who you connected with.");
        return;
      }
      if (!Number.isFinite(parsedMinutes) || parsedMinutes < 5 || parsedMinutes > 480) {
        setFormError("Time spent must be between 5 and 480 minutes.");
        return;
      }
      saveMutation.mutate({
        ...base,
        socialType: socialType.trim(),
        socialMinutes: parsedMinutes,
        connectionQuality,
      });
      return;
    }

    const parsedDuration = Number(durationMinutes);
    if (!activityType.trim()) {
      setFormError("Please enter an activity type.");
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration < 1 || parsedDuration > 600) {
      setFormError("Duration must be between 1 and 600 minutes.");
      return;
    }
    saveMutation.mutate({
      ...base,
      activityType: activityType.trim(),
      durationMinutes: parsedDuration,
      intensity,
    });
  };

  const startEdit = (entry: CheckInEntry) => {
    setEditingId(entry.id);
    setActiveTab(entry.category);
    setNotes(entry.notes ?? "");
    if (entry.category === "mood") {
      setMoodScore(entry.moodScore ?? 7);
      setEnergyLevel(entry.energyLevel ?? 7);
      setEmotionalState(entry.emotionalState ?? "Calm & clear");
    } else if (entry.category === "stress") {
      setStressLevel(entry.stressLevel ?? 5);
      setSelectedTriggers(entry.triggers ?? []);
    } else if (entry.category === "sleep") {
      setSleepHours(String(entry.sleepHours ?? 7.5));
      setSleepQuality(entry.sleepQuality ?? 7);
      setBedtime(entry.bedtime ?? "22:45");
      setWakeTime(entry.wakeTime ?? "06:30");
    } else if (entry.category === "activity") {
      setActivityType(entry.activityType ?? "Walk");
      setDurationMinutes(String(entry.durationMinutes ?? 30));
      setIntensity(entry.intensity ?? "moderate");
    } else if (entry.category === "food") {
      setMealQuality(entry.mealQuality ?? 7);
      setMealsLogged(entry.mealsLogged ?? []);
      setFoodHabits(entry.foodHabits ?? []);
    } else if (entry.category === "hydration") {
      setWaterGlasses(String(entry.waterGlasses ?? 7));
      setCaffeineCups(String(entry.caffeineCups ?? 2));
      setHydrationFeeling(entry.hydrationFeeling ?? "hydrated");
    } else if (entry.category === "mindfulness") {
      setMindfulnessPractice(entry.mindfulnessPractice ?? "Deep breathing");
      setMindfulnessMinutes(String(entry.mindfulnessMinutes ?? 10));
      setCalmnessAfter(entry.calmnessAfter ?? 8);
    } else if (entry.category === "screen") {
      setScreenHours(String(entry.screenHours ?? 6));
      setLateNightScreen(entry.lateNightScreen ?? false);
      setDigitalFatigue(entry.digitalFatigue ?? 4);
    } else {
      setSocialType(entry.socialType ?? "Close friends");
      setSocialMinutes(String(entry.socialMinutes ?? 45));
      setConnectionQuality(entry.connectionQuality ?? 8);
    }
    setFormError(null);
  };

  const entries = checkInsQuery.data ?? [];
  const visibleEntries =
    historyFilter === "all" ? entries : entries.filter((item) => item.category === historyFilter);

  return (
    <AppShell>
      <div className="space-y-7">
        <div>
          <h1 className="font-editorial text-3xl text-foreground sm:text-4xl">Daily Check-ins</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Record brief daily observations so your baseline and future stress forecasts reflect real patterns.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {/* Check-in Form Card */}
          <section className="card-editorial p-6 sm:p-7">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Check-in type">
              {CHECKIN_TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === id}
                  onClick={() => {
                    setActiveTab(id);
                    setEditingId(null);
                    setFormError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                    activeTab === id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-secondary"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              {editingId ? (
                <div className="flex items-center justify-between rounded-xl bg-accent px-3.5 py-2 text-xs text-accent-foreground">
                  <span>Editing existing {CATEGORY_LABELS[activeTab]} entry</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setNotes("");
                    }}
                    className="font-medium underline"
                  >
                    Cancel edit
                  </button>
                </div>
              ) : null}

              {formError ? (
                <div role="alert" className="rounded-xl border border-destructive/30 bg-risk-high-bg px-4 py-3 text-xs text-risk-high">
                  {formError}
                </div>
              ) : null}

              {activeTab === "mood" ? (
                <>
                  <div>
                    <div className="flex justify-between text-sm">
                      <label htmlFor="mood-score" className="font-medium">Mood Score</label>
                      <span className="font-semibold text-primary">{moodScore} / 10</span>
                    </div>
                    <input id="mood-score" type="range" min={1} max={10} value={moodScore} onChange={(e) => setMoodScore(Number(e.target.value))} className="mt-2 w-full accent-primary" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm">
                      <label htmlFor="energy-level" className="font-medium">Energy Level</label>
                      <span className="font-semibold text-primary">{energyLevel} / 10</span>
                    </div>
                    <input id="energy-level" type="range" min={1} max={10} value={energyLevel} onChange={(e) => setEnergyLevel(Number(e.target.value))} className="mt-2 w-full accent-primary" />
                  </div>
                  <div>
                    <span className="block text-sm font-medium">Emotional State</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {EMOTIONAL_STATES.map((state) => (
                        <button
                          key={state}
                          type="button"
                          onClick={() => setEmotionalState(state)}
                          className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                            emotionalState === state
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-background text-foreground hover:bg-secondary"
                          }`}
                        >
                          {state}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}

              {activeTab === "stress" ? (
                <>
                  <div>
                    <div className="flex justify-between text-sm">
                      <label htmlFor="stress-level" className="font-medium">Stress Level (1–10)</label>
                      <span className="font-semibold text-primary">{stressLevel} / 10</span>
                    </div>
                    <input id="stress-level" type="range" min={1} max={10} value={stressLevel} onChange={(e) => setStressLevel(Number(e.target.value))} className="mt-2 w-full accent-primary" />
                    <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                      <span>1 — Very calm</span>
                      <span>5 — Noticeable tension</span>
                      <span>10 — High strain</span>
                    </div>
                  </div>
                  <div>
                    <span className="block text-sm font-medium">Possible Stress Triggers</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {STRESS_TRIGGERS.map((trigger) => {
                        const active = selectedTriggers.includes(trigger);
                        return (
                          <button
                            key={trigger}
                            type="button"
                            onClick={() => toggleTrigger(trigger)}
                            className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                              active
                                ? "bg-primary text-primary-foreground"
                                : "border border-border bg-background text-foreground hover:bg-secondary"
                            }`}
                          >
                            {trigger}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : null}

              {activeTab === "sleep" ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sleep-hours" className="block text-sm font-medium">Sleep Duration (hours)</label>
                      <input id="sleep-hours" type="number" step="0.1" min={0.5} max={18} value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm">
                        <label htmlFor="sleep-quality" className="font-medium">Sleep Quality</label>
                        <span className="font-semibold text-primary">{sleepQuality} / 10</span>
                      </div>
                      <input id="sleep-quality" type="range" min={1} max={10} value={sleepQuality} onChange={(e) => setSleepQuality(Number(e.target.value))} className="mt-3 w-full accent-primary" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sleep-bedtime" className="block text-sm font-medium">Bedtime</label>
                      <input id="sleep-bedtime" type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
                    </div>
                    <div>
                      <label htmlFor="sleep-wake" className="block text-sm font-medium">Wake-up Time</label>
                      <input id="sleep-wake" type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
                    </div>
                  </div>
                </>
              ) : null}

              {activeTab === "activity" ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="activity-type" className="block text-sm font-medium">Activity Type</label>
                      <input id="activity-type" type="text" value={activityType} onChange={(e) => setActivityType(e.target.value)} placeholder="e.g. Forest walk, yoga, cycling" className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
                    </div>
                    <div>
                      <label htmlFor="activity-duration" className="block text-sm font-medium">Duration (minutes)</label>
                      <input id="activity-duration" type="number" min={1} max={600} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <span className="block text-sm font-medium">Intensity</span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(["light", "moderate", "vigorous"] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setIntensity(lvl)}
                          className={`rounded-xl border py-2 text-xs font-medium capitalize transition-colors ${
                            intensity === lvl
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-foreground hover:bg-secondary"
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}

              {activeTab === "food" ? (
                <FoodHabitsFields
                  mealQuality={mealQuality}
                  setMealQuality={setMealQuality}
                  mealsLogged={mealsLogged}
                  toggleMeal={(meal) => toggleSelection(setMealsLogged, meal)}
                  foodHabits={foodHabits}
                  toggleFoodHabit={(habit) => toggleSelection(setFoodHabits, habit)}
                />
              ) : null}

              {activeTab === "hydration" ? (
                <HydrationFields
                  waterGlasses={waterGlasses}
                  setWaterGlasses={setWaterGlasses}
                  caffeineCups={caffeineCups}
                  setCaffeineCups={setCaffeineCups}
                  hydrationFeeling={hydrationFeeling}
                  setHydrationFeeling={setHydrationFeeling}
                />
              ) : null}

              {activeTab === "mindfulness" ? (
                <MindfulnessFields
                  practice={mindfulnessPractice}
                  setPractice={setMindfulnessPractice}
                  minutes={mindfulnessMinutes}
                  setMinutes={setMindfulnessMinutes}
                  calmnessAfter={calmnessAfter}
                  setCalmnessAfter={setCalmnessAfter}
                />
              ) : null}

              {activeTab === "screen" ? (
                <ScreenTimeFields
                  screenHours={screenHours}
                  setScreenHours={setScreenHours}
                  lateNightScreen={lateNightScreen}
                  setLateNightScreen={setLateNightScreen}
                  digitalFatigue={digitalFatigue}
                  setDigitalFatigue={setDigitalFatigue}
                />
              ) : null}

              {activeTab === "social" ? (
                <SocialConnectionFields
                  socialType={socialType}
                  setSocialType={setSocialType}
                  socialMinutes={socialMinutes}
                  setSocialMinutes={setSocialMinutes}
                  connectionQuality={connectionQuality}
                  setConnectionQuality={setConnectionQuality}
                />
              ) : null}

              <div>
                <label htmlFor="checkin-notes" className="block text-sm font-medium">
                  Notes <span className="font-normal text-muted-foreground">(Optional)</span>
                </label>
                <textarea
                  id="checkin-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add helpful context about your day..."
                  className="mt-1.5 w-full rounded-xl border border-input bg-background p-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {editingId ? "Update Check-in" : `Save ${CATEGORY_LABELS[activeTab]} Check-in`}
              </button>
            </form>
          </section>

          {/* Recent Editable Entries */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-foreground">Recent Entries</h2>
              <div className="flex flex-wrap gap-1.5">
                {(["all", ...VALID_TABS] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setHistoryFilter(cat)}
                    className={`rounded-full px-3 py-1 text-xs transition-colors ${
                      historyFilter === cat
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat === "all" ? "All" : CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            {visibleEntries.length === 0 ? (
              <EmptyState
                title="No entries logged here yet"
                description="Record your first check-in using the form to start building your personal stress and recovery history."
              />
            ) : (
              <div className="space-y-3">
                {visibleEntries.map((item) => (
                  <article key={item.id} className="card-editorial p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                            {CATEGORY_LABELS[item.category]}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {new Date(item.recordedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-semibold text-foreground">
                          {formatCheckInSummary(item)}
                        </p>

                        {item.notes ? (
                          <p className="mt-1 text-xs text-muted-foreground">{item.notes}</p>
                        ) : null}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label="Edit check-in"
                          className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(item.id)}
                          aria-label="Delete check-in"
                          className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-risk-high-bg hover:text-risk-high"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}