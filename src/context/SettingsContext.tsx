"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type ThemeOption = "aurion" | "stealth" | "solar";
export type ModeOption = "developer" | "stealth" | "companion";
export type VoiceOption = "neural" | "warm" | "energetic";

interface SettingsState {
  theme: ThemeOption;
  mode: ModeOption;
  voice: VoiceOption;
  enableParticles: boolean;
  enableVibration: boolean;
}

interface SettingsContextValue extends SettingsState {
  setTheme: (theme: ThemeOption) => void;
  setMode: (mode: ModeOption) => void;
  setVoice: (voice: VoiceOption) => void;
  toggleParticles: () => void;
  toggleVibration: () => void;
}

const defaultState: SettingsState = {
  theme: "aurion",
  mode: "developer",
  voice: "neural",
  enableParticles: true,
  enableVibration: true,
};

const themePresets: Record<ThemeOption, Record<string, string>> = {
  aurion: {
    "--color-aurion-bg": "#0a0e1a",
    "--color-aurion-bg-secondary": "#0f1419",
    "--color-aurion-text": "#e8f0f7",
    "--color-aurion-text-secondary": "#a0b4c8",
    "--color-aurion-accent": "#00d9ff",
    "--color-aurion-accent-secondary": "#0099ff",
    "--color-aurion-purple": "#8b5cf6",
    "--color-aurion-container": "rgba(15, 20, 35, 0.7)",
    "--color-aurion-glass": "rgba(20, 30, 50, 0.6)",
    "--color-aurion-border": "rgba(0, 217, 255, 0.3)",
    "--color-aurion-glow": "rgba(0, 217, 255, 0.5)",
  },
  stealth: {
    "--color-aurion-bg": "#040607",
    "--color-aurion-bg-secondary": "#06090d",
    "--color-aurion-text": "#d6e2f0",
    "--color-aurion-text-secondary": "#7f94a8",
    "--color-aurion-accent": "#4ade80",
    "--color-aurion-accent-secondary": "#22c55e",
    "--color-aurion-purple": "#38bdf8",
    "--color-aurion-container": "rgba(10, 15, 20, 0.78)",
    "--color-aurion-glass": "rgba(12, 18, 25, 0.7)",
    "--color-aurion-border": "rgba(74, 222, 128, 0.25)",
    "--color-aurion-glow": "rgba(74, 222, 128, 0.35)",
  },
  solar: {
    "--color-aurion-bg": "#12080f",
    "--color-aurion-bg-secondary": "#1b0b16",
    "--color-aurion-text": "#fef9ef",
    "--color-aurion-text-secondary": "#f3d9c1",
    "--color-aurion-accent": "#fb923c",
    "--color-aurion-accent-secondary": "#f97316",
    "--color-aurion-purple": "#facc15",
    "--color-aurion-container": "rgba(32, 16, 12, 0.72)",
    "--color-aurion-glass": "rgba(45, 20, 15, 0.65)",
    "--color-aurion-border": "rgba(251, 146, 60, 0.3)",
    "--color-aurion-glow": "rgba(251, 146, 60, 0.45)",
  },
};

export const voiceProfiles: Record<VoiceOption, {
  elevenVoiceId?: string;
  elevenVoiceSettings: {
    stability: number;
    similarity_boost: number;
    style?: number;
    use_speaker_boost?: boolean;
  };
  fallback: {
    pitch: number;
    rate: number;
    volume: number;
  };
}> = {
  neural: {
    elevenVoiceId: "amiAXapsDOAiHJqbsAZj",
    elevenVoiceSettings: {
      stability: 0.55,
      similarity_boost: 0.8,
      style: 0.25,
      use_speaker_boost: true,
    },
    fallback: { pitch: 1.0, rate: 1.0, volume: 0.9 },
  },
  warm: {
    elevenVoiceId: "amiAXapsDOAiHJqbsAZj",
    elevenVoiceSettings: {
      stability: 0.65,
      similarity_boost: 0.6,
      style: 0.1,
      use_speaker_boost: false,
    },
    fallback: { pitch: 0.85, rate: 0.95, volume: 0.85 },
  },
  energetic: {
    elevenVoiceId: "amiAXapsDOAiHJqbsAZj",
    elevenVoiceSettings: {
      stability: 0.4,
      similarity_boost: 0.9,
      style: 0.5,
      use_speaker_boost: true,
    },
    fallback: { pitch: 1.15, rate: 1.08, volume: 1.0 },
  },
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<SettingsState>(() => {
    if (typeof window === "undefined") return defaultState;
    try {
      const raw = window.localStorage.getItem("aurion-settings");
      if (!raw) return defaultState;
      const parsed = JSON.parse(raw) as Partial<SettingsState>;
      return { ...defaultState, ...parsed };
    } catch (error) {
      console.warn("Failed to parse settings from localStorage", error);
      return defaultState;
    }
  });

  const persistState = useCallback((next: SettingsState) => {
    setState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("aurion-settings", JSON.stringify(next));
      } catch (error) {
        console.warn("Failed to persist settings", error);
      }
    }
  }, []);

  const setTheme = useCallback<SettingsContextValue["setTheme"]>((theme) => {
    persistState({ ...state, theme });
  }, [persistState, state]);

  const setMode = useCallback<SettingsContextValue["setMode"]>((mode) => {
    persistState({ ...state, mode });
  }, [persistState, state]);

  const setVoice = useCallback<SettingsContextValue["setVoice"]>((voice) => {
    persistState({ ...state, voice });
  }, [persistState, state]);

  const toggleParticles = useCallback(() => {
    persistState({ ...state, enableParticles: !state.enableParticles });
  }, [persistState, state]);

  const toggleVibration = useCallback(() => {
    persistState({ ...state, enableVibration: !state.enableVibration });
  }, [persistState, state]);

  const value = useMemo<SettingsContextValue>(() => ({
    ...state,
    setTheme,
    setMode,
    setVoice,
    toggleParticles,
    toggleVibration,
  }), [state, setTheme, setMode, setVoice, toggleParticles, toggleVibration]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const themeVariables = themePresets[state.theme];
    Object.entries(themeVariables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    root.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.dataset.mode = state.mode;
  }, [state.mode]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};
