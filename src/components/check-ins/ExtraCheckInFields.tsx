import { FOOD_HABIT_TAGS, HYDRATION_FEELINGS, MEAL_OPTIONS, MINDFULNESS_PRACTICES } from "./checkInMeta";

export function FoodHabitsFields({
  mealQuality,
  setMealQuality,
  mealsLogged,
  toggleMeal,
  foodHabits,
  toggleFoodHabit,
}: {
  mealQuality: number;
  setMealQuality: (value: number) => void;
  mealsLogged: string[];
  toggleMeal: (meal: string) => void;
  foodHabits: string[];
  toggleFoodHabit: (habit: string) => void;
}) {
  return (
    <>
      <div>
        <div className="flex justify-between text-sm">
          <label htmlFor="meal-quality" className="font-medium">Meal Balance & Nutrition</label>
          <span className="font-semibold text-primary">{mealQuality} / 10</span>
        </div>
        <input id="meal-quality" type="range" min={1} max={10} value={mealQuality} onChange={(e) => setMealQuality(Number(e.target.value))} className="mt-2 w-full accent-primary" />
        <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
          <span>1 — Irregular / heavy</span>
          <span>5 — Mixed</span>
          <span>10 — Nourishing & balanced</span>
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium">Meals Logged Today</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {MEAL_OPTIONS.map((meal) => {
            const active = mealsLogged.includes(meal);
            return (
              <button
                key={meal}
                type="button"
                onClick={() => toggleMeal(meal)}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  active ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground hover:bg-secondary"
                }`}
              >
                {meal}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium">Eating Patterns</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {FOOD_HABIT_TAGS.map((habit) => {
            const active = foodHabits.includes(habit);
            return (
              <button
                key={habit}
                type="button"
                onClick={() => toggleFoodHabit(habit)}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  active ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground hover:bg-secondary"
                }`}
              >
                {habit}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

export function HydrationFields({
  waterGlasses,
  setWaterGlasses,
  caffeineCups,
  setCaffeineCups,
  hydrationFeeling,
  setHydrationFeeling,
}: {
  waterGlasses: string;
  setWaterGlasses: (value: string) => void;
  caffeineCups: string;
  setCaffeineCups: (value: string) => void;
  hydrationFeeling: "dehydrated" | "light" | "hydrated" | "optimal";
  setHydrationFeeling: (value: "dehydrated" | "light" | "hydrated" | "optimal") => void;
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="water-glasses" className="block text-sm font-medium">Water Intake (glasses)</label>
          <input id="water-glasses" type="number" min={0} max={25} value={waterGlasses} onChange={(e) => setWaterGlasses(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
        </div>
        <div>
          <label htmlFor="caffeine-cups" className="block text-sm font-medium">Caffeine Intake (cups)</label>
          <input id="caffeine-cups" type="number" min={0} max={12} value={caffeineCups} onChange={(e) => setCaffeineCups(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium">Hydration Level</span>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {HYDRATION_FEELINGS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setHydrationFeeling(id)}
              className={`rounded-full border py-2 text-xs font-medium transition-colors ${
                hydrationFeeling === id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function MindfulnessFields({
  practice,
  setPractice,
  minutes,
  setMinutes,
  calmnessAfter,
  setCalmnessAfter,
}: {
  practice: string;
  setPractice: (value: string) => void;
  minutes: string;
  setMinutes: (value: string) => void;
  calmnessAfter: number;
  setCalmnessAfter: (value: number) => void;
}) {
  return (
    <>
      <div>
        <span className="block text-sm font-medium">Practice Type</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {MINDFULNESS_PRACTICES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPractice(item)}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                practice === item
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
          <label htmlFor="mindfulness-minutes" className="block text-sm font-medium">Duration (minutes)</label>
          <input id="mindfulness-minutes" type="number" min={1} max={240} value={minutes} onChange={(e) => setMinutes(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring focus:outline-none" />
        </div>
        <div>
          <div className="flex justify-between text-sm">
            <label htmlFor="calmness-after" className="font-medium">Calmness After</label>
            <span className="font-semibold text-primary">{calmnessAfter} / 10</span>
          </div>
          <input id="calmness-after" type="range" min={1} max={10} value={calmnessAfter} onChange={(e) => setCalmnessAfter(Number(e.target.value))} className="mt-3 w-full accent-primary" />
        </div>
      </div>
    </>
  );
}