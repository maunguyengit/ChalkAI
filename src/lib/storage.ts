import type { AppConfig, ProviderId } from "../types";

const KEY = "chalkai.config.v1";

export const defaultConfig: AppConfig = {
  provider: "anthropic",
  model: "claude-sonnet-4-6",
  apiKeys: {
    anthropic: "",
    deepseek: "",
    opencode: "",
  },
  opencodeBaseUrl: "https://api.opencode.ai/v1",
  penColor: "#1f1d1a",
  penWidth: 3,
};

export function loadConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultConfig };
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    return {
      ...defaultConfig,
      ...parsed,
      apiKeys: { ...defaultConfig.apiKeys, ...(parsed.apiKeys ?? {}) },
    };
  } catch {
    return { ...defaultConfig };
  }
}

export function saveConfig(config: AppConfig) {
  try {
    localStorage.setItem(KEY, JSON.stringify(config));
  } catch {
    /* storage may be unavailable in private mode */
  }
}

export function hasKeyFor(provider: ProviderId, config: AppConfig): boolean {
  const k = config.apiKeys[provider];
  return typeof k === "string" && k.trim().length > 0;
}
