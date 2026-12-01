import { Activity, BedDouble, Droplets, Flame, Monitor, Smile, Sparkles, Users, Utensils } from "lucide-react";
import type { CheckInCategory, CheckInEntry } from "@/services/api/types";

export const CHECKIN_TABS = [
  { id: "mood" as const, label: "Mood", icon: Smile },
  { id: "stress" as const, label: "Stress", icon: Flame },
  { id: "sleep" as const, label: "Sleep", icon: BedDouble },
  { id: "activity" as const, label: "Activity", icon: Activity },
  { id: "food" as const, label: "Food Habits", icon: Utensils },
  { id: "hydration" as const, label: "Hydration", icon: Droplets },
  { id: "mindfulness" as const, label: "Mindfulness", icon: Sparkles },
  { id: "screen" as const, label: "Screen Time", icon: Monitor },
  { id: "social" as const, label: "Social Connection", icon: Users },
] satisfies { id: CheckInCategory; label: string; icon: typeof Smile }[];

export const VALID_TABS: CheckInCategory[] = CHECKIN_TABS.map((t) => t.id);

export const CATEGORY_LABELS: Record<CheckInCategory, string> = {
  mood: "Mood",
  stress: "Stress",
  sleep: "Sleep",
  activity: "Activity",
  food: "Food Habits",
  hydration: "Hydration",
  mindfulness: "Mindfulness",
  screen: "Screen Time",
  social: "Social Connection",
};

export const MEAL_OPTIONS = ["Breakfast", "Lunch", "Dinner", "Healthy snacks"];

export const FOOD_HABIT_TAGS = [
  "Whole foods",
  "Balanced protein",
  "Mindful eating",
  "Skipped meal",
  "Late dinner",
  "High sugar",
];

export const HYDRATION_FEELINGS = [
  { id: "dehydrated" as const, label: "Dehydrated" },
  { id: "light" as const, label: "Light" },
  { id: "hydrated" as const, label: "Hydrated" },
  { id: "optimal" as const, label: "Optimal" },
];

export const MINDFULNESS_PRACTICES = [
  "Deep breathing",
  "Meditation",
  "Journaling",
  "Nature pause",
  "Gentle stretching",
  "Body scan",
];

export const SOCIAL_TYPES = [
  "Close friends",
  "Family",
  "Partner",
  "Colleagues",
  "Community",
  "Solo recharge",
];

export function formatCheckInSummary(item: CheckInEntry): string {
  switch (item.category) {
    case "mood":
      return `Mood ${item.moodScore}/10 · Energy ${item.energyLevel}/10 (${item.emotionalState})`;
    case "stress":
      return `Stress ${item.stressLevel}/10${item.triggers?.length ? ` · ${item.triggers.join(", ")}` : ""}`;
    case "sleep":
      return `${item.sleepHours}h sleep · Quality ${item.sleepQuality}/10 (${item.bedtime}–${item.wakeTime})`;
    case "activity":
      return `${item.activityType} · ${item.durationMinutes} min (${item.intensity})`;
    case "food": {
      const meals = item.mealsLogged?.length ? ` · ${item.mealsLogged.join(", ")}` : "";
      const habits = item.foodHabits?.length ? ` (${item.foodHabits.join(", ")})` : "";
      return `Nutrition ${item.mealQuality}/10${meals}${habits}`;
    }
    case "hydration":
      return `${item.waterGlasses} glasses water · ${item.caffeineCups ?? 0} caffeine cups (${item.hydrationFeeling ?? "hydrated"})`;
    case "mindfulness":
      return `${item.mindfulnessPractice} · ${item.mindfulnessMinutes} min · Calmness ${item.calmnessAfter}/10`;
    case "screen":
      return `${item.screenHours}h screens · Fatigue ${item.digitalFatigue}/10${item.lateNightScreen ? " · Late-night screen" : " · Screen-free bedtime"}`;
    case "social":
      return `${item.socialType} · ${item.socialMinutes} min · Connection ${item.connectionQuality}/10`;
  }
}