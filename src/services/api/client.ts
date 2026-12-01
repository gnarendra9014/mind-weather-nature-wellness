import { apiConfig } from "./config";
import { DEFAULT_CHECKINS, DEMO_BASELINE, DEMO_FORECAST, DEMO_INSIGHTS, demoStore } from "./mockStore";
import type {
  AuthResponse,
  BaselineResponse,
  CheckInEntry,
  ForecastDay,
  ForecastResponse,
  InsightsResponse,
  LoginPayload,
  OnboardingPayload,
  PreventionRecommendation,
  RecommendationFeedbackPayload,
  RegisterPayload,
  UserProfile,
  UserSettings,
} from "./types";

const DEMO_LATENCY_MS = 140;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestBackend<T>(path: string, init?: RequestInit): Promise<T> {
  const session = demoStore.getSession();
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }
  const response = await fetch(`${apiConfig.baseUrl}${path}`, {
    ...init,
    headers,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => response.statusText);
    throw new Error(detail || `API request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export const mindWeatherApi = {
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (!apiConfig.useMockApi) {
      return requestBackend<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    await delay(DEMO_LATENCY_MS);
    const profile: UserProfile = {
      ...demoStore.getProfile(),
      id: `usr_${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
    };
    demoStore.setProfile(profile);
    const token = `demo_token_${Date.now()}`;
    demoStore.setSession({ token, email: profile.email });
    return { accessToken: token, user: profile };
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (!apiConfig.useMockApi) {
      return requestBackend<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    await delay(DEMO_LATENCY_MS);
    if (payload.password.trim().length < 6) {
      throw new Error("Invalid credentials. Password must be at least 6 characters.");
    }
    const current = demoStore.getProfile();
    const user: UserProfile = {
      ...current,
      email: payload.email.trim().toLowerCase(),
    };
    demoStore.setProfile(user);
    const token = `demo_token_${Date.now()}`;
    demoStore.setSession({ token, email: user.email });
    return { accessToken: token, user };
  },

  async logout(): Promise<void> {
    demoStore.setSession(null);
  },

  async getProfile(): Promise<UserProfile> {
    if (!apiConfig.useMockApi) {
      return requestBackend<UserProfile>("/api/users/profile");
    }
    await delay(80);
    return demoStore.getProfile();
  },

  async updateProfile(patch: Partial<UserProfile>): Promise<UserProfile> {
    if (!apiConfig.useMockApi) {
      return requestBackend<UserProfile>("/api/users/profile", {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }
    await delay(DEMO_LATENCY_MS);
    const updated: UserProfile = { ...demoStore.getProfile(), ...patch };
    demoStore.setProfile(updated);
    return updated;
  },

  async saveOnboarding(payload: OnboardingPayload): Promise<UserProfile> {
    return this.updateProfile({ ...payload, onboardingCompleted: true });
  },

  async getForecast(): Promise<ForecastResponse> {
    if (!apiConfig.useMockApi) {
      return requestBackend<ForecastResponse>("/api/forecast");
    }
    await delay(100);
    return DEMO_FORECAST;
  },

  async getForecastByDate(date: string): Promise<ForecastDay> {
    if (!apiConfig.useMockApi) {
      return requestBackend<ForecastDay>(`/api/forecast/${encodeURIComponent(date)}`);
    }
    await delay(80);
    const match = DEMO_FORECAST.days.find((d) => d.date === date) ?? DEMO_FORECAST.days[0];
    if (!match) throw new Error("Forecast date not found.");
    return match;
  },

  async getBaseline(): Promise<BaselineResponse> {
    if (!apiConfig.useMockApi) {
      return requestBackend<BaselineResponse>("/api/baseline");
    }
    await delay(90);
    const checkIns = demoStore.getCheckIns();
    return {
      ...DEMO_BASELINE,
      daysObserved: DEMO_BASELINE.daysObserved + Math.max(0, checkIns.length - DEFAULT_CHECKINS.length),
    };
  },

  async getCheckIns(): Promise<CheckInEntry[]> {
    if (!apiConfig.useMockApi) {
      return requestBackend<CheckInEntry[]>("/api/checkins");
    }
    await delay(80);
    return demoStore.getCheckIns();
  },

  async createCheckIn(entry: Omit<CheckInEntry, "id">): Promise<CheckInEntry> {
    if (!apiConfig.useMockApi) {
      return requestBackend<CheckInEntry>("/api/checkins", {
        method: "POST",
        body: JSON.stringify(entry),
      });
    }
    await delay(DEMO_LATENCY_MS);
    const created: CheckInEntry = { ...entry, id: `chk_${Date.now()}` };
    const next = [created, ...demoStore.getCheckIns()];
    demoStore.setCheckIns(next);
    return created;
  },

  async updateCheckIn(entry: CheckInEntry): Promise<CheckInEntry> {
    if (!apiConfig.useMockApi) {
      return requestBackend<CheckInEntry>(`/api/checkins/${encodeURIComponent(entry.id)}`, {
        method: "PUT",
        body: JSON.stringify(entry),
      });
    }
    await delay(DEMO_LATENCY_MS);
    const next = demoStore.getCheckIns().map((item) => (item.id === entry.id ? entry : item));
    demoStore.setCheckIns(next);
    return entry;
  },

  async deleteCheckIn(id: string): Promise<void> {
    if (!apiConfig.useMockApi) {
      await requestBackend<void>(`/api/checkins/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      return;
    }
    await delay(90);
    demoStore.setCheckIns(demoStore.getCheckIns().filter((item) => item.id !== id));
  },

  async getRecommendations(): Promise<PreventionRecommendation[]> {
    if (!apiConfig.useMockApi) {
      return requestBackend<PreventionRecommendation[]>("/api/recommendations");
    }
    await delay(80);
    return demoStore.getRecommendations();
  },

  async submitRecommendationFeedback(
    payload: RecommendationFeedbackPayload,
  ): Promise<PreventionRecommendation> {
    if (!apiConfig.useMockApi) {
      return requestBackend<PreventionRecommendation>("/api/recommendations/feedback", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    await delay(100);
    const current = demoStore.getRecommendations();
    let updatedItem: PreventionRecommendation | undefined;
    const next = current.map((rec) => {
      if (rec.id !== payload.recommendationId) return rec;
      updatedItem = {
        ...rec,
        ...(payload.status !== undefined ? { status: payload.status } : {}),
        ...(payload.helpfulness !== undefined ? { helpfulness: payload.helpfulness } : {}),
        ...(payload.note !== undefined ? { feedbackNote: payload.note } : {}),
      };
      return updatedItem;
    });
    if (!updatedItem) throw new Error("Recommendation not found.");
    demoStore.setRecommendations(next);
    return updatedItem;
  },

  async getInsights(): Promise<InsightsResponse> {
    if (!apiConfig.useMockApi) {
      return requestBackend<InsightsResponse>("/api/insights");
    }
    await delay(100);
    return DEMO_INSIGHTS;
  },

  async getSettings(): Promise<UserSettings> {
    return demoStore.getSettings();
  },

  async updateSettings(settings: UserSettings): Promise<UserSettings> {
    demoStore.setSettings(settings);
    return settings;
  },

  exportUserData(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        apiMode: apiConfig.useMockApi ? "demo_mock_api" : "backend",
        profile: demoStore.getProfile(),
        settings: demoStore.getSettings(),
        checkIns: demoStore.getCheckIns(),
        recommendations: demoStore.getRecommendations(),
      },
      null,
      2,
    );
  },
};