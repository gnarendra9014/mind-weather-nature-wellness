import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { mindWeatherApi } from "@/services/api/client";
import { DEFAULT_PROFILE, DEFAULT_SETTINGS, demoStore } from "@/services/api/mockStore";
import type { LoginPayload, RegisterPayload, ThemeMode, UserProfile, UserSettings } from "@/services/api/types";

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  user: UserProfile | null;
  isAuthenticated: boolean;
  settings: UserSettings;
  updateSettings: (next: UserSettings) => Promise<void>;
  login: (payload: LoginPayload) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [user, setUser] = useState<UserProfile | null>(DEFAULT_PROFILE);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const storedSettings = demoStore.getSettings();
    setSettings(storedSettings);
    setThemeState(storedSettings.theme);
    document.documentElement.classList.toggle("dark", storedSettings.theme === "dark");

    const session = demoStore.getSession();
    if (session) {
      setUser(demoStore.getProfile());
      setIsAuthenticated(true);
    } else {
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    document.documentElement.classList.toggle("dark", mode === "dark");
    setSettings((prev) => {
      const next = { ...prev, theme: mode };
      demoStore.setSettings(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  const updateSettings = useCallback(async (next: UserSettings) => {
    const saved = await mindWeatherApi.updateSettings(next);
    setSettings(saved);
    setThemeState(saved.theme);
    document.documentElement.classList.toggle("dark", saved.theme === "dark");
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await mindWeatherApi.login(payload);
    setUser(res.user);
    setIsAuthenticated(true);
    return res.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await mindWeatherApi.register(payload);
    setUser(res.user);
    setIsAuthenticated(true);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await mindWeatherApi.logout();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    const latest = await mindWeatherApi.getProfile();
    setUser(latest);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        user,
        isAuthenticated,
        settings,
        updateSettings,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used inside AppProvider");
  return ctx;
}