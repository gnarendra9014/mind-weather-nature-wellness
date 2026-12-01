import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { mindWeatherApi } from "@/services/api/client";
import { demoStore } from "@/services/api/mockStore";

describe("Mind Weather routes & API service", () => {
  beforeEach(() => {
    demoStore.resetAll();
  });

  it("matches all 11 Mind Weather pages in the router", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const paths = [
      "/",
      "/login",
      "/signup",
      "/onboarding",
      "/dashboard",
      "/forecast",
      "/baseline",
      "/prevention",
      "/insights",
      "/check-ins",
      "/settings",
    ];
    for (const path of paths) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    }
  });

  it("creates, updates, and deletes check-in entries persistently", async () => {
    const created = await mindWeatherApi.createCheckIn({
      category: "stress",
      recordedAt: "2026-11-30T18:00:00Z",
      stressLevel: 6,
      triggers: ["Upcoming deadlines"],
      notes: "Test stress log",
    });
    const afterCreate = await mindWeatherApi.getCheckIns();
    expect(afterCreate.some((item) => item.id === created.id && item.stressLevel === 6)).toBe(true);

    await mindWeatherApi.updateCheckIn({ ...created, stressLevel: 3 });
    const afterUpdate = await mindWeatherApi.getCheckIns();
    expect(afterUpdate.find((item) => item.id === created.id)?.stressLevel).toBe(3);

    await mindWeatherApi.deleteCheckIn(created.id);
    const afterDelete = await mindWeatherApi.getCheckIns();
    expect(afterDelete.some((item) => item.id === created.id)).toBe(false);
  });

  it("creates and persists food habits, hydration, mindfulness, screen time, and social check-ins", async () => {
    const food = await mindWeatherApi.createCheckIn({
      category: "food",
      recordedAt: "2026-12-01T12:30:00Z",
      mealQuality: 8,
      mealsLogged: ["Breakfast", "Lunch"],
      foodHabits: ["Whole foods", "Balanced protein"],
    });
    const hydration = await mindWeatherApi.createCheckIn({
      category: "hydration",
      recordedAt: "2026-12-01T15:00:00Z",
      waterGlasses: 8,
      caffeineCups: 1,
      hydrationFeeling: "optimal",
    });
    const mindfulness = await mindWeatherApi.createCheckIn({
      category: "mindfulness",
      recordedAt: "2026-12-01T20:00:00Z",
      mindfulnessPractice: "Meditation",
      mindfulnessMinutes: 15,
      calmnessAfter: 9,
    });
    const screen = await mindWeatherApi.createCheckIn({
      category: "screen",
      recordedAt: "2026-12-01T21:15:00Z",
      screenHours: 5.5,
      lateNightScreen: false,
      digitalFatigue: 3,
    });
    const social = await mindWeatherApi.createCheckIn({
      category: "social",
      recordedAt: "2026-12-01T19:00:00Z",
      socialType: "Family",
      socialMinutes: 60,
      connectionQuality: 9,
    });

    const all = await mindWeatherApi.getCheckIns();
    expect(all.find((i) => i.id === food.id)?.mealQuality).toBe(8);
    expect(all.find((i) => i.id === hydration.id)?.waterGlasses).toBe(8);
    expect(all.find((i) => i.id === mindfulness.id)?.mindfulnessMinutes).toBe(15);
    expect(all.find((i) => i.id === screen.id)?.screenHours).toBe(5.5);
    expect(all.find((i) => i.id === social.id)?.connectionQuality).toBe(9);
  });

  it("records prevention recommendation status and helpfulness feedback", async () => {
    const recs = await mindWeatherApi.getRecommendations();
    const first = recs[0];
    expect(first).toBeDefined();
    if (!first) return;

    const updated = await mindWeatherApi.submitRecommendationFeedback({
      recommendationId: first.id,
      status: "completed",
      helpfulness: "helpful",
    });
    expect(updated.status).toBe("completed");
    expect(updated.helpfulness).toBe("helpful");
  });

  it("exposes clearly labelled demo forecast data and supports backend-optional probabilities", async () => {
    const forecast = await mindWeatherApi.getForecast();
    expect(forecast.source).toBe("demo_mock_api");
    expect(forecast.days).toHaveLength(3);
    expect(forecast.days[0]?.predictedProbability).toBe(0.24);
    expect(forecast.days[2]?.predictedProbability).toBeUndefined();
  });
});