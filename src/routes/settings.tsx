import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Download, LogOut, Moon, RotateCcw, Server, Shield, Sun } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { WellnessDisclaimer } from "@/components/shared/DemoModeBanner";
import { useAppContext } from "@/context/AppContext";
import { mindWeatherApi } from "@/services/api/client";
import { apiConfig } from "@/services/api/config";
import { demoStore } from "@/services/api/mockStore";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Profile & Settings — Mind Weather" },
      { name: "description", content: "Manage your personal profile, notifications, theme, data privacy controls, and export." },
      { property: "og:title", content: "Profile & Settings — Mind Weather" },
      { property: "og:description", content: "Manage your personal profile, notifications, theme, data privacy controls, and export." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const navigate = useNavigate();
  const { user, theme, setTheme, settings, updateSettings, logout, refreshProfile } = useAppContext();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [workSchedule, setWorkSchedule] = useState(user?.workSchedule ?? "");
  const [preferredCheckInTime, setPreferredCheckInTime] = useState(user?.preferredCheckInTime ?? "20:30");
  const [wearableSource, setWearableSource] = useState(user?.wearableSource ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmail(user.email);
    setWorkSchedule(user.workSchedule);
    setPreferredCheckInTime(user.preferredCheckInTime);
    setWearableSource(user.wearableSource);
  }, [user]);

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Please enter a valid name.");
      return;
    }
    setSavingProfile(true);
    try {
      await mindWeatherApi.updateProfile({
        name: name.trim(),
        email: email.trim(),
        workSchedule: workSchedule.trim(),
        preferredCheckInTime,
        wearableSource: wearableSource.trim(),
      });
      await refreshProfile();
      toast.success("Personal profile updated.");
    } catch {
      toast.error("Could not save profile changes.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleExport = () => {
    const json = mindWeatherApi.exportUserData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mind-weather-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported your personal Mind Weather data (JSON).");
  };

  const handleResetDemo = async () => {
    demoStore.resetAll();
    await refreshProfile();
    toast.success("Demo workspace restored to default sample data.");
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out.");
    navigate({ to: "/login" });
  };

  return (
    <AppShell>
      <div className="space-y-7">
        <div>
          <h1 className="font-editorial text-3xl text-foreground sm:text-4xl">Profile &amp; Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal profile, appearance, notifications, data privacy, and backend connection.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Personal Information & Preferences */}
          <section className="card-editorial p-6">
            <h2 className="text-base font-semibold text-foreground">Personal Information &amp; Preferences</h2>
            <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
              <div>
                <label htmlFor="set-name" className="block text-xs font-medium text-muted-foreground">Full Name</label>
                <input id="set-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
              </div>
              <div>
                <label htmlFor="set-email" className="block text-xs font-medium text-muted-foreground">Email</label>
                <input id="set-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
              </div>
              <div>
                <label htmlFor="set-work" className="block text-xs font-medium text-muted-foreground">Work / Study Schedule</label>
                <input id="set-work" type="text" value={workSchedule} onChange={(e) => setWorkSchedule(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="set-checkin" className="block text-xs font-medium text-muted-foreground">Preferred Check-in Time</label>
                  <input id="set-checkin" type="time" value={preferredCheckInTime} onChange={(e) => setPreferredCheckInTime(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="set-wearable" className="block text-xs font-medium text-muted-foreground">Wearable HRV Source</label>
                  <input id="set-wearable" type="text" value={wearableSource} onChange={(e) => setWearableSource(e.target.value)} placeholder="Optional" className="mt-1 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-full bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {savingProfile ? "Saving..." : "Save Profile Changes"}
              </button>
            </form>
          </section>

          {/* Theme & Notifications */}
          <div className="space-y-6">
            <section className="card-editorial p-6">
              <h2 className="text-base font-semibold text-foreground">Appearance</h2>
              <p className="mt-1 text-xs text-muted-foreground">Choose warm editorial ivory or calm deep forest.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`flex items-center gap-2.5 rounded-2xl border p-4 text-left text-sm font-medium transition-colors ${
                    theme === "light" ? "border-primary bg-secondary" : "border-border bg-background hover:bg-secondary/50"
                  }`}
                >
                  <Sun className="h-4 w-4 text-primary" />
                  <div>
                    <span className="block">Light Ivory</span>
                    <span className="text-[11px] font-normal text-muted-foreground">Daytime clarity</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`flex items-center gap-2.5 rounded-2xl border p-4 text-left text-sm font-medium transition-colors ${
                    theme === "dark" ? "border-primary bg-secondary" : "border-border bg-background hover:bg-secondary/50"
                  }`}
                >
                  <Moon className="h-4 w-4 text-primary" />
                  <div>
                    <span className="block">Deep Forest</span>
                    <span className="text-[11px] font-normal text-muted-foreground">Evening comfort</span>
                  </div>
                </button>
              </div>
            </section>

            <section className="card-editorial p-6">
              <h2 className="text-base font-semibold text-foreground">Notification Settings</h2>
              <div className="mt-4 space-y-3.5 text-sm">
                {[
                  { key: "forecastAlerts" as const, label: "Forecast shift alerts", desc: "Notify when next 1–3 day stress risk shifts above baseline." },
                  { key: "dailyCheckInReminder" as const, label: "Daily check-in reminder", desc: `Gentle reminder at ${preferredCheckInTime}.` },
                  { key: "weeklySummaryEmail" as const, label: "Weekly reflection digest", desc: "Summary of forecasts vs. actual reported outcomes." },
                ].map((item) => (
                  <label key={item.key} className="flex cursor-pointer items-start justify-between gap-4">
                    <div>
                      <span className="block font-medium text-foreground">{item.label}</span>
                      <span className="text-xs text-muted-foreground">{item.desc}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.notifications[item.key]}
                      onChange={(e) => {
                        void updateSettings({
                          ...settings,
                          notifications: { ...settings.notifications, [item.key]: e.target.checked },
                        });
                        toast.success("Notification preference updated.");
                      }}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                  </label>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Privacy, Export & Backend Architecture */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card-editorial p-6">
            <div className="flex items-center gap-2 text-primary">
              <Shield className="h-4 w-4" />
              <h2 className="text-base font-semibold text-foreground">Data Privacy &amp; Export</h2>
            </div>
            <div className="mt-4 space-y-3.5 text-sm">
              {[
                { key: "allowPersonalizationLearning" as const, label: "Personal baseline learning", desc: "Allow your logged outcomes to calibrate your personal model." },
                { key: "includeWearableSignals" as const, label: "Include wearable HRV signals", desc: "Use overnight HRV readings when available." },
                { key: "includeCalendarWorkload" as const, label: "Include schedule workload estimates", desc: "Factor upcoming session density into 1–3 day forecasts." },
              ].map((item) => (
                <label key={item.key} className="flex cursor-pointer items-start justify-between gap-4">
                  <div>
                    <span className="block font-medium text-foreground">{item.label}</span>
                    <span className="text-xs text-muted-foreground">{item.desc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.privacy[item.key]}
                    onChange={(e) => {
                      void updateSettings({
                        ...settings,
                        privacy: { ...settings.privacy, [item.key]: e.target.checked },
                      });
                      toast.success("Privacy setting updated.");
                    }}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                </label>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-border pt-5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary"
              >
                <Download className="h-3.5 w-3.5" />
                Export My Data (JSON)
              </button>
              <button
                type="button"
                onClick={() => void handleResetDemo()}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
            </div>
          </section>

          <section className="card-editorial flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center gap-2 text-primary">
                <Server className="h-4 w-4" />
                <h2 className="text-base font-semibold text-foreground">Account &amp; Backend Integration</h2>
              </div>
              <div className="mt-4 rounded-xl bg-secondary/65 p-4 text-xs">
                <p className="font-medium text-foreground">Active Data Layer: {apiConfig.environmentLabel}</p>
                <p className="mt-1 text-muted-foreground">
                  Configured endpoint base: <code className="text-[11px]">{apiConfig.baseUrl}</code>
                </p>
                <p className="mt-1 text-muted-foreground">
                  Set <code className="text-[11px]">VITE_API_BASE_URL</code> and{" "}
                  <code className="text-[11px]">VITE_USE_MOCK_API=false</code> to switch directly to your Python
                  FastAPI + PostgreSQL prediction engine.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <span className="text-xs text-muted-foreground">Signed in as {user?.email ?? "Demo User"}</span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-2 rounded-full border border-destructive/40 px-4 py-2 text-xs font-medium text-destructive hover:bg-risk-high-bg"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </section>
        </div>

        <WellnessDisclaimer />
      </div>
    </AppShell>
  );
}