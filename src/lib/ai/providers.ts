import type { ProviderConfig, ProviderId } from "../../types";

export const providerPresets: Record<ProviderId, ProviderConfig> = {
  anthropic: {
    id: "anthropic",
    label: "Claude Code",
    baseUrl: "https://api.anthropic.com",
    needsKey: true,
    docs: "https://console.anthropic.com/",
    models: [
      { id: "claude-opus-4-8", label: "Claude Opus 4.8", vision: true },
      { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", vision: true },
      { id: "claude-haiku-4-5", label: "Claude Haiku 4.5", vision: true },
    ],
  },
  deepseek: {
    id: "deepseek",
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com",
    needsKey: true,
    docs: "https://platform.deepseek.com/",
    models: [
      { id: "deepseek-chat", label: "DeepSeek Chat (V3)", vision: false },
      { id: "deepseek-reasoner", label: "DeepSeek Reasoner (R1)", vision: false },
    ],
  },
  opencode: {
    id: "opencode",
    label: "OpenCode Go",
    baseUrl: "https://api.opencode.ai/v1",
    needsKey: true,
    docs: "Configurable in Settings. OpenAI-compatible.",
    models: [
      { id: "minimax-m3", label: "minimax-m3", vision: true },
      { id: "kimi-k2.6", label: "Kimi K2.6", vision: true },
      { id: "glm-4.6", label: "GLM 4.6", vision: true },
      { id: "qwen-3", label: "Qwen 3", vision: true },
    ],
  },
};

export const AI_DRAW_PALETTE = {
  ink: "#1f1d1a",
  accent: "#d65a3e",
  highlight: "#f3c14a",
  sage: "#4a7d6e",
  clay: "#8c5a3e",
};
