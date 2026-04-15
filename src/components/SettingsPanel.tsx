import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboard } from "@/hooks/use-dashboard";

export function SettingsPanel() {
  const { settings, updateSettings, settingsOpen, setSettingsOpen } = useDashboard();

  if (!settingsOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 flex items-center justify-center bg-background/60 backdrop-blur-sm"
        onClick={() => setSettingsOpen(false)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-mono text-sm font-bold tracking-widest text-neon-cyan text-glow-cyan">
              ◈ SETTINGS
            </h2>
            <button
              onClick={() => setSettingsOpen(false)}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            <SettingSlider
              label="Refresh Rate"
              value={settings.refreshRate}
              min={100}
              max={2000}
              step={100}
              unit="ms"
              onChange={(v) => updateSettings({ refreshRate: v })}
            />
            <SettingSlider
              label="Chart Window"
              value={settings.chartWindow}
              min={20}
              max={200}
              step={10}
              unit="pts"
              onChange={(v) => updateSettings({ chartWindow: v })}
            />

            <div className="border-t border-border pt-4">
              <div className="mb-2 font-mono text-[10px] tracking-widest text-neon-purple text-glow-purple">
                ALERT THRESHOLDS
              </div>
              <div className="space-y-3">
                <SettingSlider
                  label="Pulse Freq"
                  value={settings.pulseThreshold}
                  min={30}
                  max={100}
                  step={5}
                  unit="Hz"
                  onChange={(v) => updateSettings({ pulseThreshold: v })}
                  color="cyan"
                />
                <SettingSlider
                  label="Cognitive Load"
                  value={settings.loadThreshold}
                  min={30}
                  max={100}
                  step={5}
                  unit="%"
                  onChange={(v) => updateSettings({ loadThreshold: v })}
                  color="purple"
                />
                <SettingSlider
                  label="Synapse Activity"
                  value={settings.synapseThreshold}
                  min={30}
                  max={100}
                  step={5}
                  unit="%"
                  onChange={(v) => updateSettings({ synapseThreshold: v })}
                  color="cyan"
                />
              </div>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <SettingToggle
                label="Alerts Enabled"
                checked={settings.alertsEnabled}
                onChange={(v) => updateSettings({ alertsEnabled: v })}
              />
              <SettingToggle
                label="Sound Effects"
                checked={settings.soundEnabled}
                onChange={(v) => updateSettings({ soundEnabled: v })}
              />
              <SettingToggle
                label="Scanline Effect"
                checked={settings.scanlineEnabled}
                onChange={(v) => updateSettings({ scanlineEnabled: v })}
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function SettingSlider({
  label, value, min, max, step, unit, onChange, color = "cyan",
}: {
  label: string; value: number; min: number; max: number; step: number; unit: string;
  onChange: (v: number) => void; color?: "cyan" | "purple";
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-[10px] text-muted-foreground">{label}</span>
        <span className={`font-mono text-[10px] font-bold tabular-nums ${color === "cyan" ? "text-neon-cyan" : "text-neon-purple"}`}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-muted accent-neon-cyan"
      />
    </div>
  );
}

function SettingToggle({
  label, checked, onChange,
}: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="font-mono text-[10px] text-muted-foreground">{label}</span>
      <div
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-neon-cyan glow-cyan-sm" : "bg-muted"}`}
        onClick={() => onChange(!checked)}
      >
        <div
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-foreground transition-transform ${checked ? "translate-x-4" : ""}`}
        />
      </div>
    </label>
  );
}
