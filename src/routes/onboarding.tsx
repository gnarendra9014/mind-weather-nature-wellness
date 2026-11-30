import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Info, Loader2 } from "lucide-react";
import forestBackdrop from "@/assets/onboarding-misty-forest.jpg";
import { MindWeatherLogo } from "@/components/brand/MindWeatherLogo";
import { useAppContext } from "@/context/AppContext";
import { mindWeatherApi } from "@/services/api/client";
import type { OnboardingPayload } from "@/services/api/types";
import { toast } from "sonner";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Personal Baseline Setup — Mind Weather" },
      { name: "description", content: "Establish your initial routine, sleep schedule, and wellness profile in Mind Weather." },
      { property: "og:title", content: "Personal Baseline Setup — Mind Weather" },
      { property: "og:description", content: "Establish your initial routine, sleep schedule, and wellness profile in Mind Weather." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OnboardingPage,
});

const STEPS = [
  {
    title: "Personal Profile",
    why: "Your name personalizes check-ins, and optional age helps contextualize typical physiological recovery ranges such as sleep and HRV.",
  },
  {
    title: "Daily Routine & Sleep",
    why: "Sleep consistency and movement habits are among the strongest signals when learning your personal baseline and spotting early deviations.",
  },
  {
    title: "Work Rhythm & Check-ins",
    why: "Understanding your work or study hours helps separate expected weekday effort from genuine overload, and schedules reminders at a calm time.",
  },
  {
    title: "Stress Baseline & Wearable (Optional)",
    why: "An initial self-assessment gives your profile a starting reference while wearable HRV remains completely optional—you can skip or add it anytime.",
  },
];

function OnboardingPage() {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAppContext();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<OnboardingPayload>({
    name: user?.name ?? "",
    age: user?.age ?? null,
    dailyRoutine: user?.dailyRoutine ?? "Balanced morning focus, afternoon collaboration",
    sleepBedtime: user?.sleepBedtime ?? "22:45",
    sleepWakeTime: user?.sleepWakeTime ?? "06:30",
    typicalActivityLevel: user?.typicalActivityLevel ?? "moderate",
    workSchedule: user?.workSchedule ?? "Mon–Fri, 09:00–17:30",
    preferredCheckInTime: user?.preferredCheckInTime ?? "20:30",
    initialStressAssessment: user?.initialStressAssessment ?? 5,
    hasWearableHrv: user?.hasWearableHrv ?? false,
    wearableSource: user?.wearableSource ?? "",
  });

  const currentStep = STEPS[step] ?? STEPS[0]!;

  const handleNext = () => {
    setError(null);
    if (step === 0 && form.name.trim().length < 2) {
      setError("Please enter your name so we can personalize your workspace.");
      return;
    }
    if (step === 0 && form.age !== null && (form.age < 13 || form.age > 110)) {
      setError("Age must be between 13 and 110, or leave it blank to skip.");
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleFinish = async () => {
    setSaving(true);
    setError(null);
    try {
      await mindWeatherApi.saveOnboarding({
        ...form,
        name: form.name.trim() || "Member",
      });
      await refreshProfile();
      toast.success("Your initial profile is ready.");
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save onboarding profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <img
        src={forestBackdrop}
        alt="Misty pine valley in warm morning light"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="photo-scrim-dark absolute inset-0" />

      <div className="relative mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center justify-between text-forest-foreground">
          <Link to="/">
            <MindWeatherLogo variant="sidebar" />
          </Link>
          <span className="text-xs font-medium text-forest-foreground/85">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>

        <div className="card-editorial p-6 sm:p-10">
          <div className="mb-6 flex gap-2" aria-label="Onboarding progress">
            {STEPS.map((s, idx) => (
              <div
                key={s.title}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  idx <= step ? "bg-primary" : "bg-secondary"
                }`}
              />
            ))}
          </div>

          <h1 className="font-editorial text-3xl text-foreground">{currentStep.title}</h1>
          <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-secondary/75 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>
              <strong className="font-medium text-foreground">Why we ask:</strong> {currentStep.why}
            </p>
          </div>

          {error ? (
            <div role="alert" className="mt-5 rounded-xl border border-destructive/30 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
              {error}
            </div>
          ) : null}

          <div className="mt-6 space-y-5">
            {step === 0 ? (
              <>
                <div>
                  <label htmlFor="ob-name" className="block text-sm font-medium text-foreground">
                    Preferred name
                  </label>
                  <input
                    id="ob-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Sarah"
                    className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ob-age" className="block text-sm font-medium text-foreground">
                    Age <span className="font-normal text-muted-foreground">(Optional)</span>
                  </label>
                  <input
                    id="ob-age"
                    type="number"
                    min={13}
                    max={110}
                    value={form.age ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, age: e.target.value ? Number(e.target.value) : null })
                    }
                    placeholder="Skip or enter age"
                    className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <div>
                  <label htmlFor="ob-routine" className="block text-sm font-medium text-foreground">
                    Daily routine <span className="font-normal text-muted-foreground">(Optional)</span>
                  </label>
                  <input
                    id="ob-routine"
                    type="text"
                    value={form.dailyRoutine}
                    onChange={(e) => setForm({ ...form, dailyRoutine: e.target.value })}
                    placeholder="e.g. Early riser, focused mornings, evening walk"
                    className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ob-bedtime" className="block text-sm font-medium text-foreground">
                      Typical bedtime
                    </label>
                    <input
                      id="ob-bedtime"
                      type="time"
                      value={form.sleepBedtime}
                      onChange={(e) => setForm({ ...form, sleepBedtime: e.target.value })}
                      className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-wake" className="block text-sm font-medium text-foreground">
                      Typical wake-up time
                    </label>
                    <input
                      id="ob-wake"
                      type="time"
                      value={form.sleepWakeTime}
                      onChange={(e) => setForm({ ...form, sleepWakeTime: e.target.value })}
                      className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <span className="block text-sm font-medium text-foreground">Typical activity level</span>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {(["sedentary", "light", "moderate", "active"] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setForm({ ...form, typicalActivityLevel: level })}
                        className={`rounded-xl border px-3 py-2.5 text-sm capitalize transition-colors ${
                          form.typicalActivityLevel === level
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-foreground hover:bg-secondary"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <div>
                  <label htmlFor="ob-work" className="block text-sm font-medium text-foreground">
                    Work or study schedule <span className="font-normal text-muted-foreground">(Optional)</span>
                  </label>
                  <input
                    id="ob-work"
                    type="text"
                    value={form.workSchedule}
                    onChange={(e) => setForm({ ...form, workSchedule: e.target.value })}
                    placeholder="e.g. Mon–Fri 9:00–17:30, or flexible graduate research"
                    className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="ob-checkin-time" className="block text-sm font-medium text-foreground">
                    Preferred daily check-in time
                  </label>
                  <input
                    id="ob-checkin-time"
                    type="time"
                    value={form.preferredCheckInTime}
                    onChange={(e) => setForm({ ...form, preferredCheckInTime: e.target.value })}
                    className="mt-1.5 h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="ob-stress" className="text-sm font-medium text-foreground">
                      Current baseline stress self-assessment <span className="font-normal text-muted-foreground">(Optional)</span>
                    </label>
                    <span className="text-sm font-semibold text-primary">
                      {form.initialStressAssessment !== null ? `${form.initialStressAssessment} / 10` : "Skipped"}
                    </span>
                  </div>
                  <input
                    id="ob-stress"
                    type="range"
                    min={1}
                    max={10}
                    value={form.initialStressAssessment ?? 5}
                    onChange={(e) => setForm({ ...form, initialStressAssessment: Number(e.target.value) })}
                    className="mt-2.5 w-full accent-primary"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                    <span>1 — Very calm</span>
                    <span>5 — Moderate</span>
                    <span>10 — Overwhelmed</span>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={form.hasWearableHrv}
                      onChange={(e) => setForm({ ...form, hasWearableHrv: e.target.checked })}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <div>
                      <span className="block text-sm font-medium text-foreground">
                        I track HRV or sleep with a wearable device (Optional)
                      </span>
                      <span className="text-xs text-muted-foreground">
                        If unchecked, Mind Weather marks HRV signals as unavailable rather than estimating them.
                      </span>
                    </div>
                  </label>
                  {form.hasWearableHrv ? (
                    <input
                      type="text"
                      value={form.wearableSource}
                      onChange={(e) => setForm({ ...form, wearableSource: e.target.value })}
                      placeholder="Device name (e.g. Oura, Garmin, Apple Watch)"
                      className="mt-3 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
                    />
                  ) : null}
                </div>
              </>
            ) : null}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <div className="flex items-center gap-2.5">
              {step < STEPS.length - 1 ? (
                <>
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s + 1)}
                      className="rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      Skip optional
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {saving ? "Saving..." : "Enter Workspace"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}