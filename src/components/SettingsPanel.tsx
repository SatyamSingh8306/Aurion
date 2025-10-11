"use client";

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  FiX,
  FiSunrise,
  FiMoon,
  FiStar,
  FiCode,
  FiUserX,
} from "react-icons/fi";
import { RiRobot2Line } from "react-icons/ri";
import { useSettings, ThemeOption, ModeOption, VoiceOption } from "@/context/SettingsContext";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const themeOptions: { value: ThemeOption; label: string; description: string; icon: ReactNode }[] = [
  { value: "aurion", label: "Aurion Core", description: "Signature cyan neural glow", icon: <FiSunrise className="w-4 h-4" /> },
  { value: "stealth", label: "Stealth Shadow", description: "Low-key dark tactical mode", icon: <FiMoon className="w-4 h-4" /> },
  { value: "solar", label: "Solar Flare", description: "High energy warm gradient", icon: <FiStar className="w-4 h-4" /> },
];

const modeOptions: { value: ModeOption; label: string; description: string; icon: ReactNode }[] = [
  { value: "developer", label: "Developer", description: "Verbose diagnostics & logs", icon: <FiCode className="w-4 h-4" /> },
  { value: "stealth", label: "Stealth", description: "Minimal visuals, quiet presence", icon: <FiUserX className="w-4 h-4" /> },
  { value: "companion", label: "Companion", description: "Expressive, empathetic assistant", icon: <RiRobot2Line className="w-4 h-4" /> },
];

const voiceOptions: { value: VoiceOption; label: string; description: string }[] = [
  { value: "neural", label: "Neural Prime", description: "Balanced cinematic tonality" },
  { value: "warm", label: "Warm Presence", description: "Gentle, comforting timbre" },
  { value: "energetic", label: "Energetic Pulse", description: "High energy, motivational" },
];

export const SettingsPanel = ({ isOpen, onClose }: SettingsPanelProps) => {
  const {
    theme,
    mode,
    voice,
    enableParticles,
    enableVibration,
    setTheme,
    setMode,
    setVoice,
    toggleParticles,
    toggleVibration,
  } = useSettings();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="min-h-full flex items-center justify-center px-4 py-12">
        <div className="glass-panel-strong border border-cyan-400/40 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden relative bg-gray-900/80">
          <button
            onClick={onClose}
            className="absolute top-2 right-2 text-cyan-400 hover:text-cyan-500"
            aria-label="Close settings"
          >
            <FiX className="w-6 h-6" />
          </button>
          <section className="px-6 py-8">
            <h2 className="text-2xl font-bold text-cyan-400 mb-6">Interface Settings</h2>

            <div className="mt-4">
              <h3 className="text-lg font-bold text-cyan-400 mb-2">Theme</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {themeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setTheme(option.value)}
                    className={`flex items-center justify-center px-4 py-2 rounded-lg border transition-colors ${theme === option.value
                        ? "border-cyan-500 bg-cyan-500/10 text-cyan-300"
                        : "border-gray-700 text-gray-300 hover:border-cyan-400"
                      }`}
                  >
                    <span className="mr-2">{option.icon}</span>
                    <span className="text-sm">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-bold text-cyan-400 mb-2">Mode</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {modeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setMode(option.value)}
                    className={`flex items-center justify-center px-4 py-2 rounded-lg border transition-colors ${mode === option.value
                        ? "border-purple-500 bg-purple-500/10 text-purple-300"
                        : "border-gray-700 text-gray-300 hover:border-purple-400"
                      }`}
                  >
                    <span className="mr-2">{option.icon}</span>
                    <span className="text-sm">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-bold text-cyan-400 mb-2">Voice Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {voiceOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setVoice(option.value)}
                    className={`px-4 py-2 rounded-lg border transition-colors text-sm ${voice === option.value
                        ? "border-cyan-500 bg-cyan-500/10 text-cyan-300"
                        : "border-gray-700 text-gray-300 hover:border-cyan-400"
                      }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-cyan-400 mb-2">Environmental Effects</h3>
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={enableParticles}
                    onChange={toggleParticles}
                    className="w-4 h-4 text-cyan-500 rounded focus:ring-cyan-500"
                  />
                  <span className="text-gray-300">Enable ambient particles</span>
                </label>
                <label className="flex items-center space-x-3 mt-2">
                  <input
                    type="checkbox"
                    checked={enableVibration}
                    onChange={toggleVibration}
                    className="w-4 h-4 text-cyan-500 rounded focus:ring-cyan-500"
                  />
                  <span className="text-gray-300">Enable haptic feedback</span>
                </label>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
};