export interface ApiConfig {
  baseUrl: string;
  useMockApi: boolean;
  environmentLabel: string;
}

const envBaseUrl = import.meta.env["VITE_API_BASE_URL"] as string | undefined;
const envUseMock = import.meta.env["VITE_USE_MOCK_API"] as string | undefined;

export const apiConfig: ApiConfig = {
  baseUrl: envBaseUrl?.trim() || "http://localhost:8000",
  useMockApi: envUseMock ? envUseMock.toLowerCase() !== "false" : !envBaseUrl?.trim(),
  environmentLabel: envBaseUrl?.trim()
    ? `FastAPI Backend (${envBaseUrl.trim()})`
    : "Demo Mock API (FastAPI-ready)",
};