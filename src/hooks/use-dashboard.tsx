import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export interface DashboardSettings {
  refreshRate: number;       // ms between telemetry updates
  chartWindow: number;       // number of data points to show
  pulseThreshold: number;    // Hz — alert above this
  loadThreshold: number;     // % — alert above this
  synapseThreshold: number;  // alert above this
  alertsEnabled: boolean;
  soundEnabled: boolean;
  scanlineEnabled: boolean;
}

const defaults: DashboardSettings = {
  refreshRate: 500,
  chartWindow: 60,
  pulseThreshold: 75,
  loadThreshold: 80,
  synapseThreshold: 85,
  alertsEnabled: true,
  soundEnabled: false,
  scanlineEnabled: true,
};

interface Alert {
  id: string;
  metric: string;
  value: number;
  threshold: number;
  timestamp: number;
  severity: "warning" | "critical";
}

interface DashboardContextType {
  settings: DashboardSettings;
  updateSettings: (partial: Partial<DashboardSettings>) => void;
  alerts: Alert[];
  addAlert: (alert: Omit<Alert, "id" | "timestamp">) => void;
  dismissAlert: (id: string) => void;
  clearAlerts: () => void;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<DashboardSettings>(defaults);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const updateSettings = useCallback((partial: Partial<DashboardSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const addAlert = useCallback((alert: Omit<Alert, "id" | "timestamp">) => {
    setAlerts((prev) => {
      // Avoid duplicate alerts for the same metric within 5 seconds
      const recent = prev.find(
        (a) => a.metric === alert.metric && Date.now() - a.timestamp < 5000
      );
      if (recent) return prev;
      const newAlert: Alert = {
        ...alert,
        id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
      };
      return [newAlert, ...prev].slice(0, 50);
    });
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const clearAlerts = useCallback(() => setAlerts([]), []);

  return (
    <DashboardContext.Provider
      value={{ settings, updateSettings, alerts, addAlert, dismissAlert, clearAlerts, settingsOpen, setSettingsOpen }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
}
