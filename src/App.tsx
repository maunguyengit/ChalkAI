import { useEffect } from "react";
import { TopBar } from "./components/TopBar";
import { ToolRail } from "./components/ToolRail";
import { Whiteboard } from "./components/Whiteboard";
import { ChatPanel } from "./components/ChatPanel";
import { SettingsModal } from "./components/SettingsModal";
import { useStore } from "./state/store";

export function App() {
  const settingsOpen = useStore((s) => s.settingsOpen);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") useStore.getState().closeSettings();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [settingsOpen]);

  return (
    <div className="app">
      <TopBar />
      <main className="app__main">
        <ToolRail />
        <Whiteboard />
        <ChatPanel />
      </main>
      {settingsOpen && <SettingsModal />}
    </div>
  );
}
