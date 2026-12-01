import { SOCIAL_TYPES } from "./checkInMeta";

export function ScreenTimeFields({
  screenHours,
  setScreenHours,
  lateNightScreen,
  setLateNightScreen,
  digitalFatigue,
  setDigitalFatigue,
}: {
  screenHours: string;
  setScreenHours: (value: string) => void;
  lateNightScreen: boolean;
  setLateNightScreen: (value: boolean) => void;
  digitalFatigue: number;
  setDigitalFatigue: (value: number) => void;
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="screen-hours" className="block text-sm font-medium">Daily Screen Time (hours)</label>
          <input id="screen-hours" type="number" step="0.5" min={0} max={24} value={screenHours} onChange={(e) => setScreenHours(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
        </div>
        <div>
          <span className="block text-sm font-medium">Screens within 1h of bed?</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {[
              { value: false, label: "No" },
              { value: true, label: "Yes" },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setLateNightScreen(opt.value)}
                className={`h-10 rounded-full border text-xs font-medium transition-colors ${
                  lateNightScreen === opt.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-secondary"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-sm">
          <label htmlFor="digital-fatigue" className="font-medium">Digital Fatigue</label>
          <span className="font-semibold text-primary">{digitalFatigue} / 10</span>
        </div>
        <input id="digital-fatigue" type="range" min={1} max={10} value={digitalFatigue} onChange={(e) => setDigitalFatigue(Number(e.target.value))} className="mt-2 w-full accent-primary" />
        <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
          <span>1 — Fresh & rested</span>
          <span>5 — Mild eye strain</span>
          <span>10 — Mentally drained</span>
        </div>
      </div>
    </>
  );
}

export function SocialConnectionFields({
  socialType,
  setSocialType,
  socialMinutes,
  setSocialMinutes,
  connectionQuality,
  setConnectionQuality,
}: {
  socialType: string;
  setSocialType: (value: string) => void;
  socialMinutes: string;
  setSocialMinutes: (value: string) => void;
  connectionQuality: number;
  setConnectionQuality: (value: number) => void;
}) {
  return (
    <>
      <div>
        <span className="block text-sm font-medium">Who You Connected With</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {SOCIAL_TYPES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSocialType(item)}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                socialType === item
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background text-foreground hover:bg-secondary"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="social-minutes" className="block text-sm font-medium">Time Spent (minutes)</label>
          <input id="social-minutes" type="number" min={5} max={480} value={socialMinutes} onChange={(e) => setSocialMinutes(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
        </div>
        <div>
          <div className="flex justify-between text-sm">
            <label htmlFor="connection-quality" className="font-medium">Connection Quality</label>
            <span className="font-semibold text-primary">{connectionQuality} / 10</span>
          </div>
          <input id="connection-quality" type="range" min={1} max={10} value={connectionQuality} onChange={(e) => setConnectionQuality(Number(e.target.value))} className="mt-3 w-full accent-primary" />
        </div>
      </div>
    </>
  );
}