export type RiskCategory = "low" | "moderate" | "elevated";
export type DataOrigin = "measured" | "estimated" | "unavailable";
export type RecommendationStatus = "pending" | "completed" | "skipped";
export type RecommendationHelpfulness = "helpful" | "not_helpful" | null;
export type CheckInCategory =
  | "mood"
  | "stress"
  | "sleep"
  | "activity"
  | "food"
  | "hydration"
  | "mindfulness"
  | "screen"
  | "social";
export type ThemeMode = "light" | "dark";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number | null;
  dailyRoutine: string;
  sleepBedtime: string;
  sleepWakeTime: string;
  typicalActivityLevel: "sedentary" | "light" | "moderate" | "active";
  workSchedule: string;
  preferredCheckInTime: string;
  initialStressAssessment: number | null;
  hasWearableHrv: boolean;
  wearableSource: string;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface OnboardingPayload {
  name: string;
  age: number | null;
  dailyRoutine: string;
  sleepBedtime: string;
  sleepWakeTime: string;
  typicalActivityLevel: "sedentary" | "light" | "moderate" | "active";
  workSchedule: string;
  preferredCheckInTime: string;
  initialStressAssessment: number | null;
  hasWearableHrv: boolean;
  wearableSource: string;
}

export interface ContributingFactor {
  id: string;
  key: "sleep" | "hrv" | "mood" | "activity" | "workload" | "history";
  label: string;
  summary: string;
  impactDirection: "protective" | "neutral" | "elevating";
  impactMagnitude: "low" | "moderate" | "high";
  dataOrigin: DataOrigin;
  recentValue: string;
  baselineValue: string;
}

export interface ForecastDay {
  date: string;
  dayLabel: string;
  riskCategory: RiskCategory;
  /** Supplied strictly by the backend prediction engine; omitted when unavailable. */
  predictedProbability?: number;
  /** Relative shift vs the user's learned baseline, in percent. */
  deltaVsBaselinePercent: number;
  /** Relative risk index (0-100) for visualization supplied by backend. */
  riskIndex: number;
  shortExplanation: string;
  modelExplanation: string;
  historicalContext: string;
  /** Confidence or uncertainty info rendered only when provided by backend. */
  uncertaintyNote?: string;
  contributingFactors: ContributingFactor[];
}

export interface ForecastResponse {
  source: "demo_mock_api" | "backend_ml_engine";
  generatedAt: string;
  modelVersion: string;
  days: ForecastDay[];
}

export interface BaselineMetric {
  key: "sleep" | "hrv" | "mood" | "activity" | "stress" | "workload";
  label: string;
  baselineValue: string;
  recentValue: string;
  deviationLabel: string;
  deviationStatus: "aligned" | "watch" | "notable";
  dataOrigin: DataOrigin;
  baselineNumeric: number;
  recentNumeric: number;
  unit: string;
}

export interface BaselineResponse {
  source: "demo_mock_api" | "backend_ml_engine";
  daysObserved: number;
  recommendedDaysForMaturity: number;
  maturityStage: "early" | "calibrating" | "established";
  lastUpdated: string;
  metrics: BaselineMetric[];
}

export interface PreventionRecommendation {
  id: string;
  title: string;
  description: string;
  whyRecommended: string;
  targetFactor: string;
  targetForecastDate: string;
  suggestedTime: string;
  estimatedDuration: string;
  priority: "high" | "medium" | "gentle";
  status: RecommendationStatus;
  helpfulness: RecommendationHelpfulness;
  feedbackNote?: string;
}

export interface RecommendationFeedbackPayload {
  recommendationId: string;
  status?: RecommendationStatus;
  helpfulness?: RecommendationHelpfulness;
  note?: string;
}

export interface CheckInEntry {
  id: string;
  category: CheckInCategory;
  recordedAt: string;
  // Mood fields
  moodScore?: number;
  energyLevel?: number;
  emotionalState?: string;
  // Stress fields
  stressLevel?: number;
  triggers?: string[];
  // Sleep fields
  sleepHours?: number;
  sleepQuality?: number;
  bedtime?: string;
  wakeTime?: string;
  // Activity fields
  activityType?: string;
  durationMinutes?: number;
  intensity?: "light" | "moderate" | "vigorous";
  // Food habits fields
  mealQuality?: number;
  mealsLogged?: string[];
  foodHabits?: string[];
  // Hydration fields
  waterGlasses?: number;
  caffeineCups?: number;
  hydrationFeeling?: "dehydrated" | "light" | "hydrated" | "optimal";
  // Mindfulness fields
  mindfulnessPractice?: string;
  mindfulnessMinutes?: number;
  calmnessAfter?: number;
  // Screen time fields
  screenHours?: number;
  lateNightScreen?: boolean;
  digitalFatigue?: number;
  // Social connection fields
  socialType?: string;
  socialMinutes?: number;
  connectionQuality?: number;
  // Common
  notes?: string;
}

export interface HistoricalOutcomePoint {
  date: string;
  label: string;
  /** Past model forecast risk index (0-100), clearly distinct from reported outcome. */
  predictedRiskIndex: number;
  predictedCategory: RiskCategory;
  /** Actual user-reported stress (1-10 scale), null when user didn't log that day. */
  actualStressReported: number | null;
  sleepHours: number | null;
  moodScore: number | null;
  hrvMs: number | null;
}

export interface InsightsSummary {
  periodLabel: string;
  avgReportedStress: number;
  avgSleepHours: number;
  avgMoodScore: number;
  avgHrvMs: number | null;
  completedRecommendations: number;
  helpfulRatePercent: number;
  keyObservation: string;
}

export interface InsightsResponse {
  source: "demo_mock_api" | "backend_ml_engine";
  history: HistoricalOutcomePoint[];
  weeklySummary: InsightsSummary;
  monthlySummary: InsightsSummary;
  recommendationEffectiveness: {
    factor: string;
    completed: number;
    markedHelpful: number;
  }[];
}

export interface UserSettings {
  theme: ThemeMode;
  notifications: {
    forecastAlerts: boolean;
    dailyCheckInReminder: boolean;
    weeklySummaryEmail: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
  };
  privacy: {
    allowPersonalizationLearning: boolean;
    includeWearableSignals: boolean;
    includeCalendarWorkload: boolean;
  };
}