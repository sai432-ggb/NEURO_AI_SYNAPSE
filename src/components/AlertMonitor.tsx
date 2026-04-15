import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboard } from "@/hooks/use-dashboard";
import type { NeuralTelemetry } from "@/hooks/use-neuro-api";

interface AlertMonitorProps {
  latest: NeuralTelemetry | null;
}

export function AlertMonitor({ latest }: AlertMonitorProps) {
  const { settings, alerts, addAlert, dismissAlert, clearAlerts } = useDashboard();
  const prevRef = useRef<NeuralTelemetry | null>(null);

  useEffect(() => {
    if (!latest || !settings.alertsEnabled) return;

    // Only check when data changes
    if (prevRef.current?.timestamp === latest.timestamp) return;
    prevRef.current = latest;

    if (latest.pulseFrequency > settings.pulseThreshold) {
      addAlert({
        metric: "Pulse Frequency",
        value: latest.pulseFrequency,
        threshold: settings.pulseThreshold,
        severity: latest.pulseFrequency > settings.pulseThreshold * 1.15 ? "critical" : "warning",
      });
    }

    if (latest.cognitiveLoad > settings.loadThreshold) {
      addAlert({
        metric: "Cognitive Load",
        value: latest.cognitiveLoad,
        threshold: settings.loadThreshold,
        severity: latest.cognitiveLoad > settings.loadThreshold * 1.1 ? "critical" : "warning",
      });
    }

    if (latest.synapseActivity > settings.synapseThreshold) {
      addAlert({
        metric: "Synapse Activity",
        value: latest.synapseActivity,
        threshold: settings.synapseThreshold,
        severity: latest.synapseActivity > settings.synapseThreshold * 1.1 ? "critical" : "warning",
      });
    }
  }, [latest, settings, addAlert]);

  const recentAlerts = alerts.slice(0, 5);

  if (recentAlerts.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <motion.div
            className="h-2 w-2 rounded-full bg-destructive"
            animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
            transition={{ duration: 0.6, repeat: Infinity }}
          />
          <span className="font-mono text-[10px] tracking-widest text-destructive">
            ALERTS ({alerts.length})
          </span>
        </div>
        {alerts.length > 0 && (
          <button
            onClick={clearAlerts}
            className="font-mono text-[9px] text-muted-foreground hover:text-foreground transition-colors"
          >
            CLEAR ALL
          </button>
        )}
      </div>
      <AnimatePresence mode="popLayout">
        {recentAlerts.map((alert) => (
          <motion.div
            key={alert.id}
            layout
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.95 }}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
              alert.severity === "critical"
                ? "border-destructive/50 bg-destructive/10"
                : "border-amber-500/40 bg-amber-500/10"
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`font-mono text-[9px] font-bold ${
                  alert.severity === "critical" ? "text-destructive" : "text-amber-400"
                }`}>
                  {alert.severity === "critical" ? "⚠ CRITICAL" : "△ WARNING"}
                </span>
              </div>
              <div className="font-mono text-[10px] text-foreground truncate">
                {alert.metric}: {alert.value.toFixed(1)} &gt; {alert.threshold}
              </div>
            </div>
            <button
              onClick={() => dismissAlert(alert.id)}
              className="ml-2 text-muted-foreground hover:text-foreground"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
