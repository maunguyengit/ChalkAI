import { create } from "zustand";
import type {
  AppConfig,
  BoardElement,
  ChatMessage,
  DrawAction,
  ElementId,
  ProviderId,
  Tool,
} from "../types";
import { defaultConfig, loadConfig, saveConfig } from "../lib/storage";
import { providerPresets } from "../lib/ai/providers";

const uid = () => Math.random().toString(36).slice(2, 10);

const HISTORY_LIMIT = 50;

export interface AppState {
  /* board */
  elements: BoardElement[];
  history: BoardElement[][];
  selectedTool: Tool;
  penColor: string;
  penWidth: number;
  /* chat */
  messages: ChatMessage[];
  isStreaming: boolean;
  /* model */
  config: AppConfig;
  /* ui */
  settingsOpen: boolean;
  modelMenuOpen: boolean;

  /* actions: board */
  setTool: (tool: Tool) => void;
  setPenColor: (color: string) => void;
  setPenWidth: (w: number) => void;
  addElement: (el: BoardElement) => void;
  addElements: (els: BoardElement[]) => void;
  clearBoard: (source?: "user" | "ai") => void;
  undo: () => void;
  replaceElements: (els: BoardElement[]) => void;

  /* actions: chat */
  addMessage: (m: ChatMessage) => void;
  setStreaming: (b: boolean) => void;
  clearMessages: () => void;
  updateMessage: (id: ElementId, patch: Partial<ChatMessage>) => void;

  /* actions: model */
  setProvider: (p: ProviderId) => void;
  setModel: (m: string) => void;
  setApiKey: (p: ProviderId, k: string) => void;
  setOpencodeBaseUrl: (u: string) => void;
  /* actions: ui */
  openSettings: () => void;
  closeSettings: () => void;
  toggleModelMenu: () => void;
  closeModelMenu: () => void;
}

const initialConfig = loadConfig();

export const useStore = create<AppState>((set, get) => ({
  /* state */
  elements: [],
  history: [],
  selectedTool: "pen",
  penColor: initialConfig.penColor,
  penWidth: initialConfig.penWidth,
  messages: [],
  isStreaming: false,
  config: initialConfig,
  settingsOpen: false,
  modelMenuOpen: false,

  /* board actions */
  setTool: (tool) => set({ selectedTool: tool }),
  setPenColor: (color) => {
    set({ penColor: color });
    const next = { ...get().config, penColor: color };
    saveConfig(next);
    set({ config: next });
  },
  setPenWidth: (w) => {
    set({ penWidth: w });
    const next = { ...get().config, penWidth: w };
    saveConfig(next);
    set({ config: next });
  },

  addElement: (el) => {
    const prev = get().elements;
    const history = [...get().history, prev].slice(-HISTORY_LIMIT);
    set({ elements: [...prev, el], history });
  },

  addElements: (els) => {
    if (els.length === 0) return;
    const prev = get().elements;
    const history = [...get().history, prev].slice(-HISTORY_LIMIT);
    set({ elements: [...prev, ...els], history });
  },

  clearBoard: (source) => {
    const prev = get().elements;
    const history = [...get().history, prev].slice(-HISTORY_LIMIT);
    const next = source ? prev.filter((e) => e.source !== source) : [];
    set({ elements: next, history });
  },

  undo: () => {
    const history = get().history;
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    set({ elements: prev, history: history.slice(0, -1) });
  },

  replaceElements: (els) => {
    const prev = get().elements;
    const history = [...get().history, prev].slice(-HISTORY_LIMIT);
    set({ elements: els, history });
  },

  /* chat */
  addMessage: (m) => set({ messages: [...get().messages, m] }),
  setStreaming: (b) => set({ isStreaming: b }),
  clearMessages: () => set({ messages: [] }),
  updateMessage: (id, patch) => {
    set({
      messages: get().messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  },

  /* model */
  setProvider: (p) => {
    const config = { ...get().config, provider: p };
    const firstModel = (providerPresets[p]?.models[0]?.id) ?? config.model;
    const next = { ...config, model: firstModel };
    saveConfig(next);
    set({ config: next, modelMenuOpen: false });
  },
  setModel: (m) => {
    const next = { ...get().config, model: m };
    saveConfig(next);
    set({ config: next, modelMenuOpen: false });
  },
  setApiKey: (p, k) => {
    const next = {
      ...get().config,
      apiKeys: { ...get().config.apiKeys, [p]: k },
    };
    saveConfig(next);
    set({ config: next });
  },
  setOpencodeBaseUrl: (u) => {
    const next = { ...get().config, opencodeBaseUrl: u };
    saveConfig(next);
    set({ config: next });
  },

  /* ui */
  openSettings: () => set({ settingsOpen: true, modelMenuOpen: false }),
  closeSettings: () => set({ settingsOpen: false }),
  toggleModelMenu: () => set({ modelMenuOpen: !get().modelMenuOpen }),
  closeModelMenu: () => set({ modelMenuOpen: false }),
}));

/* provider presets are imported above */

export { uid };
export type { DrawAction };
