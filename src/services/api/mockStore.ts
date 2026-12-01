import type {
  BaselineResponse,
  CheckInEntry,
  ForecastResponse,
  InsightsResponse,
  PreventionRecommendation,
  UserProfile,
  UserSettings,
} from "./types";

const STORAGE_KEYS = {
  session: "mw_demo_session_v1",
  profile: "mw_demo_profile_v1",
  checkIns: "mw_demo_checkins_v1",
  recommendations: "mw_demo_recommendations_v1",
  settings: "mw_demo_settings_v1",
} as const;

export const DEFAULT_PROFILE: UserProfile = {
  id: "usr_demo_sarah",
  name: "Sarah Lindqvist",
  email: "sarah@mindweather.app",
  age: 31,
  dailyRoutine: "Early riser, focused morning blocks, evening walk",
  sleepBedtime: "22:45",
  sleepWakeTime: "06:30",
  typicalActivityLevel: "moderate",
  workSchedule: "Mon–Fri, 09:00–17:30 (hybrid knowledge work)",
  preferredCheckInTime: "20:30",
  initialStressAssessment: 5,
  hasWearableHrv: true,
  wearableSource: "Optical Wrist Wearable (Manual / Sync)",
  onboardingCompleted: true,
  createdAt: "2026-10-12T08:00:00Z",
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: "light",
  notifications: {
    forecastAlerts: true,
    dailyCheckInReminder: true,
    weeklySummaryEmail: false,
    quietHoursStart: "22:00",
    quietHoursEnd: "07:00",
  },
  privacy: {
    allowPersonalizationLearning: true,
    includeWearableSignals: true,
    includeCalendarWorkload: true,
  },
};

export const DEMO_FORECAST: ForecastResponse = {
  source: "demo_mock_api",
  generatedAt: "2026-11-30T07:15:00Z",
  modelVersion: "demo-preview-stub (awaiting FastAPI ML engine)",
  days: [
    {
      date: "2026-12-01",
      dayLabel: "Tomorrow",
      riskCategory: "low",
      predictedProbability: 0.24,
      deltaVsBaselinePercent: -15,
      riskIndex: 26,
      shortExplanation: "Your sleep consistency and overnight HRV stay comfortably aligned with your personal baseline.",
      modelExplanation:
        "Recent sleep duration averaged 7.6h over the past three nights with steady morning HRV (70 ms). Calendar workload remains balanced through Tuesday afternoon, keeping forecasted strain below your personal baseline.",
      historicalContext:
        "In similar weeks where sleep stayed above 7.3h and HRV remained near 68–72 ms, your reported stress stayed low (3–4/10).",
      uncertaintyNote: "Moderate data completeness: 5 of 6 personal signals measured in the last 48 hours.",
      contributingFactors: [
        { id: "f1-sleep", key: "sleep", label: "Sleep Patterns", summary: "7.6h average over 3 nights (+0.1h vs baseline)", impactDirection: "protective", impactMagnitude: "high", dataOrigin: "measured", recentValue: "7.6h", baselineValue: "7.5h" },
        { id: "f1-hrv", key: "hrv", label: "HRV Changes", summary: "Overnight HRV steady at 70 ms (+2 ms)", impactDirection: "protective", impactMagnitude: "moderate", dataOrigin: "measured", recentValue: "70 ms", baselineValue: "68 ms" },
        { id: "f1-mood", key: "mood", label: "Mood Trends", summary: "Calm and steady across recent check-ins", impactDirection: "protective", impactMagnitude: "moderate", dataOrigin: "measured", recentValue: "7.4 / 10", baselineValue: "7.2 / 10" },
        { id: "f1-activity", key: "activity", label: "Physical Activity", summary: "42 min brisk walk logged yesterday", impactDirection: "protective", impactMagnitude: "low", dataOrigin: "measured", recentValue: "42 min/d", baselineValue: "38 min/d" },
        { id: "f1-workload", key: "workload", label: "Upcoming Workload", summary: "Estimated from weekly schedule (3 meetings)", impactDirection: "neutral", impactMagnitude: "low", dataOrigin: "estimated", recentValue: "Light", baselineValue: "Moderate" },
        { id: "f1-history", key: "history", label: "Historical Stress Patterns", summary: "Tuesdays rarely elevate when Monday sleep holds", impactDirection: "neutral", impactMagnitude: "low", dataOrigin: "measured", recentValue: "3.6 / 10", baselineValue: "4.1 / 10" },
      ],
    },
    {
      date: "2026-12-02",
      dayLabel: "Day 2",
      riskCategory: "moderate",
      predictedProbability: 0.56,
      deltaVsBaselinePercent: 20,
      riskIndex: 58,
      shortExplanation: "Clustered mid-week deadlines and back-to-back sessions may increase cognitive load.",
      modelExplanation:
        "Two consecutive high-focus afternoon blocks overlap with your historical mid-week dip in evening recovery time. Protecting an unscheduled pause between sessions reduces the likelihood of carryover fatigue.",
      historicalContext:
        "Across the past month, Wednesdays with four or more consecutive meetings preceded a +1.8 point rise in evening stress ratings.",
      uncertaintyNote: "Wider uncertainty range: afternoon calendar load is estimated from schedule density.",
      contributingFactors: [
        { id: "f2-workload", key: "workload", label: "Upcoming Workload", summary: "Dense 5-hour meeting block estimated Wednesday", impactDirection: "elevating", impactMagnitude: "high", dataOrigin: "estimated", recentValue: "High density", baselineValue: "Moderate" },
        { id: "f2-history", key: "history", label: "Historical Stress Patterns", summary: "Mid-week deadline clusters elevated stress 3 of last 4 weeks", impactDirection: "elevating", impactMagnitude: "moderate", dataOrigin: "measured", recentValue: "5.9 / 10", baselineValue: "4.1 / 10" },
        { id: "f2-sleep", key: "sleep", label: "Sleep Patterns", summary: "Slight bedtime drift (+35 min) noted last night", impactDirection: "elevating", impactMagnitude: "moderate", dataOrigin: "measured", recentValue: "6.9h", baselineValue: "7.5h" },
        { id: "f2-hrv", key: "hrv", label: "HRV Changes", summary: "Morning wearable reading not synced for this horizon", impactDirection: "neutral", impactMagnitude: "low", dataOrigin: "unavailable", recentValue: "Unavailable", baselineValue: "68 ms" },
        { id: "f2-mood", key: "mood", label: "Mood Trends", summary: "Mild anticipation noted in latest check-in", impactDirection: "neutral", impactMagnitude: "low", dataOrigin: "measured", recentValue: "6.8 / 10", baselineValue: "7.2 / 10" },
        { id: "f2-activity", key: "activity", label: "Physical Activity", summary: "No mid-week movement block scheduled yet", impactDirection: "elevating", impactMagnitude: "low", dataOrigin: "estimated", recentValue: "Low", baselineValue: "Moderate" },
      ],
    },
    {
      date: "2026-12-03",
      dayLabel: "Day 3",
      riskCategory: "low",
      // Intentionally omitted predictedProbability & uncertaintyNote to demonstrate backend-optional rendering
      deltaVsBaselinePercent: -10,
      riskIndex: 31,
      shortExplanation: "Recovery window opens Thursday if Wednesday evening wind-down stays protected.",
      modelExplanation:
        "Workload tapers after Wednesday's deliverables, and your personal history shows rapid recovery when sleep returns above 7.5 hours. Probability score will populate once Wednesday's actual sleep and HRV arrive.",
      historicalContext:
        "Post-deadline Thursdays historically rebound toward your baseline within 24 hours when evening recovery is maintained.",
      contributingFactors: [
        { id: "f3-workload", key: "workload", label: "Upcoming Workload", summary: "Lighter open-focus schedule estimated Thursday", impactDirection: "protective", impactMagnitude: "moderate", dataOrigin: "estimated", recentValue: "Light", baselineValue: "Moderate" },
        { id: "f3-sleep", key: "sleep", label: "Sleep Patterns", summary: "Depends on Wednesday wind-down adherence", impactDirection: "neutral", impactMagnitude: "moderate", dataOrigin: "unavailable", recentValue: "Pending", baselineValue: "7.5h" },
        { id: "f3-hrv", key: "hrv", label: "HRV Changes", summary: "Awaiting overnight physiological signal", impactDirection: "neutral", impactMagnitude: "low", dataOrigin: "unavailable", recentValue: "Unavailable", baselineValue: "68 ms" },
        { id: "f3-mood", key: "mood", label: "Mood Trends", summary: "Post-milestone relief pattern observed previously", impactDirection: "protective", impactMagnitude: "moderate", dataOrigin: "estimated", recentValue: "7.3 / 10", baselineValue: "7.2 / 10" },
        { id: "f3-activity", key: "activity", label: "Physical Activity", summary: "Regular evening walk expected", impactDirection: "protective", impactMagnitude: "low", dataOrigin: "estimated", recentValue: "35 min", baselineValue: "38 min/d" },
        { id: "f3-history", key: "history", label: "Historical Stress Patterns", summary: "Thursdays average 3.8/10 across last 6 weeks", impactDirection: "protective", impactMagnitude: "moderate", dataOrigin: "measured", recentValue: "3.8 / 10", baselineValue: "4.1 / 10" },
      ],
    },
  ],
};

export const DEMO_BASELINE: BaselineResponse = {
  source: "demo_mock_api",
  daysObserved: 34,
  recommendedDaysForMaturity: 45,
  maturityStage: "calibrating",
  lastUpdated: "2026-11-30T07:10:00Z",
  metrics: [
    { key: "sleep", label: "Average Sleep Duration", baselineValue: "7.5h avg", recentValue: "7.2h (7d)", deviationLabel: "-0.3h slight dip", deviationStatus: "watch", dataOrigin: "measured", baselineNumeric: 7.5, recentNumeric: 7.2, unit: "hrs" },
    { key: "hrv", label: "Typical HRV Range", baselineValue: "64–72 ms (68 avg)", recentValue: "69 ms (7d)", deviationLabel: "+1 ms within range", deviationStatus: "aligned", dataOrigin: "measured", baselineNumeric: 68, recentNumeric: 69, unit: "ms" },
    { key: "mood", label: "Typical Mood Pattern", baselineValue: "7.2 / 10 avg", recentValue: "7.1 / 10 (7d)", deviationLabel: "-0.1 steady", deviationStatus: "aligned", dataOrigin: "measured", baselineNumeric: 7.2, recentNumeric: 7.1, unit: "/10" },
    { key: "activity", label: "Activity Patterns", baselineValue: "38 min/day (Moderate)", recentValue: "34 min/day", deviationLabel: "-10% slightly lower", deviationStatus: "watch", dataOrigin: "measured", baselineNumeric: 38, recentNumeric: 34, unit: "min" },
    { key: "stress", label: "Historical Stress Levels", baselineValue: "4.1 / 10 avg", recentValue: "4.6 / 10 (7d)", deviationLabel: "+0.5 mid-week rise", deviationStatus: "notable", dataOrigin: "measured", baselineNumeric: 4.1, recentNumeric: 4.6, unit: "/10" },
    { key: "workload", label: "Workload Patterns", baselineValue: "3.2 focus blocks/day", recentValue: "4.1 blocks/day", deviationLabel: "+28% above usual", deviationStatus: "notable", dataOrigin: "estimated", baselineNumeric: 3.2, recentNumeric: 4.1, unit: "blocks" },
  ],
};

export const DEFAULT_RECOMMENDATIONS: PreventionRecommendation[] = [
  {
    id: "rec_1",
    title: "Schedule a 15-minute buffer between afternoon sessions",
    description: "Block an unscheduled quiet pause between 14:30 and 14:45 before your mid-week review block.",
    whyRecommended: "Wednesday's workload estimate shows 5 hours of back-to-back sessions, which previously preceded elevated evening stress.",
    targetFactor: "Upcoming Workload",
    targetForecastDate: "2026-12-02",
    suggestedTime: "Tomorrow · 14:30",
    estimatedDuration: "15 min",
    priority: "high",
    status: "pending",
    helpfulness: null,
  },
  {
    id: "rec_2",
    title: "Follow a consistent 22:15 evening wind-down routine",
    description: "Dim screens 30 minutes before bed and spend 10 minutes reading or journaling to protect 7.5–8h of sleep.",
    whyRecommended: "Your bedtime shifted 35 minutes later last night; keeping sleep near your 7.5h baseline is your strongest protective factor.",
    targetFactor: "Sleep Patterns",
    targetForecastDate: "2026-12-01",
    suggestedTime: "Tonight · 22:15",
    estimatedDuration: "30 min",
    priority: "high",
    status: "pending",
    helpfulness: null,
  },
  {
    id: "rec_3",
    title: "Practice 4–7–8 paced breathing before high-focus work",
    description: "Complete four slow breathing cycles before opening your inbox or entering deadline discussions.",
    whyRecommended: "Supports autonomic down-regulation ahead of predicted cognitive load spikes.",
    targetFactor: "HRV Changes",
    targetForecastDate: "2026-12-02",
    suggestedTime: "Wednesday · 09:00",
    estimatedDuration: "5 min",
    priority: "medium",
    status: "completed",
    helpfulness: "helpful",
  },
  {
    id: "rec_4",
    title: "Defer one non-urgent deliverable to Thursday morning",
    description: "Review Wednesday's task list today and move one low-urgency item into Thursday's lighter focus window.",
    whyRecommended: "Reduces peak task concentration on Day 2 when forecasted stress risk rises +20% above baseline.",
    targetFactor: "Historical Stress Patterns",
    targetForecastDate: "2026-12-02",
    suggestedTime: "Tomorrow · 16:00",
    estimatedDuration: "10 min",
    priority: "medium",
    status: "pending",
    helpfulness: null,
  },
  {
    id: "rec_5",
    title: "Take an unhurried outdoor walk after lunch",
    description: "Step outside for 25 minutes without podcasts or phone calls to reset attention.",
    whyRecommended: "Weekly movement dipped 10% below your personal baseline of 38 min/day.",
    targetFactor: "Physical Activity",
    targetForecastDate: "2026-12-01",
    suggestedTime: "Tomorrow · 12:45",
    estimatedDuration: "25 min",
    priority: "gentle",
    status: "pending",
    helpfulness: null,
  },
];

export const DEFAULT_CHECKINS: CheckInEntry[] = [
  { id: "chk_1", category: "mood", recordedAt: "2026-11-30T08:20:00Z", moodScore: 8, energyLevel: 7, emotionalState: "Calm & clear", notes: "Unrushed morning coffee and quiet start before work." },
  { id: "chk_2", category: "sleep", recordedAt: "2026-11-30T07:05:00Z", sleepHours: 7.6, sleepQuality: 8, bedtime: "22:40", wakeTime: "06:20", notes: "Woke before alarm, felt rested." },
  { id: "chk_3", category: "stress", recordedAt: "2026-11-29T20:15:00Z", stressLevel: 4, triggers: ["Upcoming deadlines"], notes: "Mild anticipation about Wednesday's design review, otherwise grounded." },
  { id: "chk_4", category: "activity", recordedAt: "2026-11-29T17:45:00Z", activityType: "Brisk Forest Walk", durationMinutes: 42, intensity: "moderate", notes: "Cleared my head after desk hours." },
  { id: "chk_5", category: "sleep", recordedAt: "2026-11-29T07:15:00Z", sleepHours: 6.9, sleepQuality: 6, bedtime: "23:20", wakeTime: "06:15", notes: "Stayed up reading later than planned." },
  { id: "chk_6", category: "stress", recordedAt: "2026-11-27T19:30:00Z", stressLevel: 6, triggers: ["Back-to-back meetings", "Short sleep"], notes: "Afternoon fatigue built up around 16:00." },
  { id: "chk_7", category: "food", recordedAt: "2026-11-30T13:15:00Z", mealQuality: 8, mealsLogged: ["Breakfast", "Lunch"], foodHabits: ["Whole foods", "Mindful eating"], notes: "Warm oats in the morning and a balanced grain bowl for lunch." },
  { id: "chk_8", category: "hydration", recordedAt: "2026-11-29T16:30:00Z", waterGlasses: 7, caffeineCups: 2, hydrationFeeling: "hydrated", notes: "Switched to herbal tea after 14:00." },
  { id: "chk_9", category: "mindfulness", recordedAt: "2026-11-28T21:00:00Z", mindfulnessPractice: "Deep breathing", mindfulnessMinutes: 12, calmnessAfter: 8, notes: "Slow 4-6 breathing before reading." },
  { id: "chk_10", category: "screen", recordedAt: "2026-11-29T21:40:00Z", screenHours: 6.5, lateNightScreen: false, digitalFatigue: 4, notes: "Put phone on Do Not Disturb after 21:00." },
  { id: "chk_11", category: "social", recordedAt: "2026-11-28T18:30:00Z", socialType: "Close friends", socialMinutes: 75, connectionQuality: 9, notes: "Relaxed dinner and walk with friends." },
];

export const DEMO_INSIGHTS: InsightsResponse = {
  source: "demo_mock_api",
  history: [
    { date: "2026-11-03", label: "Nov 3", predictedRiskIndex: 32, predictedCategory: "low", actualStressReported: 3.5, sleepHours: 7.6, moodScore: 7.5, hrvMs: 70 },
    { date: "2026-11-06", label: "Nov 6", predictedRiskIndex: 55, predictedCategory: "moderate", actualStressReported: 6.0, sleepHours: 6.7, moodScore: 6.4, hrvMs: 62 },
    { date: "2026-11-09", label: "Nov 9", predictedRiskIndex: 28, predictedCategory: "low", actualStressReported: 3.0, sleepHours: 7.9, moodScore: 7.8, hrvMs: 73 },
    { date: "2026-11-12", label: "Nov 12", predictedRiskIndex: 68, predictedCategory: "elevated", actualStressReported: 7.0, sleepHours: 6.3, moodScore: 5.9, hrvMs: 59 },
    { date: "2026-11-15", label: "Nov 15", predictedRiskIndex: 35, predictedCategory: "low", actualStressReported: 4.0, sleepHours: 7.5, moodScore: 7.2, hrvMs: null },
    { date: "2026-11-18", label: "Nov 18", predictedRiskIndex: 60, predictedCategory: "moderate", actualStressReported: 5.5, sleepHours: 6.8, moodScore: 6.7, hrvMs: 65 },
    { date: "2026-11-21", label: "Nov 21", predictedRiskIndex: 30, predictedCategory: "low", actualStressReported: 3.5, sleepHours: 7.8, moodScore: 7.6, hrvMs: 71 },
    { date: "2026-11-24", label: "Nov 24", predictedRiskIndex: 42, predictedCategory: "low", actualStressReported: 4.0, sleepHours: 7.4, moodScore: 7.1, hrvMs: 68 },
    { date: "2026-11-25", label: "Nov 25", predictedRiskIndex: 64, predictedCategory: "moderate", actualStressReported: 6.5, sleepHours: 6.5, moodScore: 6.2, hrvMs: 61 },
    { date: "2026-11-26", label: "Nov 26", predictedRiskIndex: 48, predictedCategory: "moderate", actualStressReported: 5.0, sleepHours: 7.1, moodScore: 6.9, hrvMs: 66 },
    { date: "2026-11-27", label: "Nov 27", predictedRiskIndex: 58, predictedCategory: "moderate", actualStressReported: 6.0, sleepHours: 6.9, moodScore: 6.6, hrvMs: null },
    { date: "2026-11-28", label: "Nov 28", predictedRiskIndex: 34, predictedCategory: "low", actualStressReported: 3.5, sleepHours: 7.7, moodScore: 7.5, hrvMs: 70 },
    { date: "2026-11-29", label: "Nov 29", predictedRiskIndex: 36, predictedCategory: "low", actualStressReported: 4.0, sleepHours: 7.0, moodScore: 7.2, hrvMs: 69 },
    { date: "2026-11-30", label: "Nov 30", predictedRiskIndex: 28, predictedCategory: "low", actualStressReported: null, sleepHours: 7.6, moodScore: 8.0, hrvMs: 71 },
  ],
  weeklySummary: {
    periodLabel: "Past 7 Days",
    avgReportedStress: 4.6,
    avgSleepHours: 7.2,
    avgMoodScore: 7.1,
    avgHrvMs: 67.5,
    completedRecommendations: 9,
    helpfulRatePercent: 78,
    keyObservation:
      "Actual stress stayed lower on days following 7.4h+ sleep and scheduled afternoon pauses, compared with mid-week meeting clusters.",
  },
  monthlySummary: {
    periodLabel: "Past 30 Days",
    avgReportedStress: 4.7,
    avgSleepHours: 7.3,
    avgMoodScore: 7.0,
    avgHrvMs: 67.1,
    completedRecommendations: 31,
    helpfulRatePercent: 74,
    keyObservation:
      "Across 30 days of demo logs, short sleep nights (<6.8h) paired with dense afternoon workloads consistently preceded higher reported stress.",
  },
  recommendationEffectiveness: [
    { factor: "Sleep Wind-Down", completed: 11, markedHelpful: 9 },
    { factor: "Task Buffers", completed: 8, markedHelpful: 7 },
    { factor: "Paced Breathing", completed: 7, markedHelpful: 5 },
    { factor: "Outdoor Walk", completed: 5, markedHelpful: 4 },
  ],
};

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in demo storage
  }
}

export const demoStore = {
  getSession: () => readJson<{ token: string; email: string } | null>(STORAGE_KEYS.session, { token: "demo_token_sarah", email: DEFAULT_PROFILE.email }),
  setSession: (session: { token: string; email: string } | null) => {
    if (!isBrowser()) return;
    if (!session) {
      window.localStorage.removeItem(STORAGE_KEYS.session);
    } else {
      writeJson(STORAGE_KEYS.session, session);
    }
  },
  getProfile: () => readJson<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE),
  setProfile: (profile: UserProfile) => writeJson(STORAGE_KEYS.profile, profile),
  getCheckIns: () => readJson<CheckInEntry[]>(STORAGE_KEYS.checkIns, DEFAULT_CHECKINS),
  setCheckIns: (items: CheckInEntry[]) => writeJson(STORAGE_KEYS.checkIns, items),
  getRecommendations: () =>
    readJson<PreventionRecommendation[]>(STORAGE_KEYS.recommendations, DEFAULT_RECOMMENDATIONS),
  setRecommendations: (items: PreventionRecommendation[]) =>
    writeJson(STORAGE_KEYS.recommendations, items),
  getSettings: () => readJson<UserSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  setSettings: (settings: UserSettings) => writeJson(STORAGE_KEYS.settings, settings),
  resetAll: () => {
    if (!isBrowser()) return;
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
  },
};