import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useNeuroStream, useAgentProcess, useNeuralGraph } from "@/hooks/use-neuro-api";
import { DashboardProvider, useDashboard } from "@/hooks/use-dashboard";
import { TelemetryPanel } from "@/components/TelemetryPanel";
import { SynapseAgent } from "@/components/SynapseAgent";
import { NeuralGraph } from "@/components/NeuralGraph";
import { SettingsPanel } from "@/components/SettingsPanel";
import { AlertMonitor } from "@/components/AlertMonitor";
import { BootSequence } from "@/components/BootSequence";
import { LiveClock } from "@/components/LiveClock";

export const Route = createFileRoute("/")({
  component: DashboardWrapper,
  head: () => ({
    meta: [
      { title: "NeuroDash — Neuro-Adaptive AI Dashboard" },
      { name: "description", content: "Enterprise-grade neuro-adaptive AI dashboard with live telemetry, synapse agent, and neural pathway visualization." },
    ],
  }),
});

function DashboardWrapper() {
  return (
    <DashboardProvider>
      <DashboardInner />
    </DashboardProvider>
  );
}

function DashboardInner() {
  const [booted, setBooted] = useState(false);
  const handleBootComplete = useCallback(() => setBooted(true), []);

  if (!booted) {
    return <BootSequence onComplete={handleBootComplete} />;
  }

  return <Dashboard />;
}

function Dashboard() {
  const { settings, setSettingsOpen, alerts } = useDashboard();
  const { data, connected, latest } = useNeuroStream(settings.chartWindow);
  const { messages, status, isLoading, sendMessage } = useAgentProcess();
  const { nodes, edges } = useNeuralGraph(latest);
  const [activeTab, setActiveTab] = useState<"telemetry" | "agent" | "graph">("telemetry");

  return (
    <div className="flex h-screen flex-col overflow-hidden neural-grid">
      {/* Scanline overlay */}
      {settings.scanlineEnabled && (
        <div className="pointer-events-none fixed inset-0 z-50 scanline" />
      )}

      {/* Settings modal */}
      <SettingsPanel />

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between border-b border-border bg-surface/80 px-3 sm:px-6 py-2.5 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <motion.div
            className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-neon-cyan glow-cyan-sm"
            animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <h1 className="font-mono text-xs sm:text-sm font-bold tracking-widest text-foreground text-glow-cyan">
            NEURO<span className="text-neon-purple">DASH</span>
          </h1>
          <span className="hidden sm:inline ml-1 rounded-full border border-neon-cyan/30 bg-neon-cyan-muted px-2 py-0.5 font-mono text-[9px] text-neon-cyan">
            v2.4
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Alert indicator */}
          {alerts.length > 0 && (
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="flex items-center gap-1"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-destructive" />
              <span className="font-mono text-[9px] text-destructive">{alerts.length}</span>
            </motion.div>
          )}

          <div className="hidden sm:flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-400" : "bg-destructive"}`} />
            <span className="font-mono text-[10px] text-muted-foreground">
              {connected ? "ONLINE" : "OFFLINE"}
            </span>
          </div>

          <LiveClock />

          <button
            onClick={() => setSettingsOpen(true)}
            className="rounded-md border border-border bg-surface-elevated p-1.5 text-muted-foreground transition-colors hover:text-foreground hover:border-neon-cyan/50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile tab navigation */}
      <div className="flex lg:hidden border-b border-border bg-surface/60 shrink-0">
        {(["telemetry", "agent", "graph"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 font-mono text-[10px] tracking-widest transition-colors ${
              activeTab === tab
                ? "text-neon-cyan border-b-2 border-neon-cyan bg-neon-cyan-muted"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "telemetry" ? "◈ TELEMETRY" : tab === "agent" ? "◈ AGENT" : "◈ GRAPH"}
          </button>
        ))}
      </div>

      {/* Main grid — desktop */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {/* Desktop layout */}
        <div className="hidden lg:grid h-full grid-cols-12 gap-2 p-2" style={{ gridTemplateRows: "1fr 1fr" }}>
          {/* Telemetry — left */}
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="col-span-4 row-span-2 rounded-xl border border-border bg-card/60 p-3 backdrop-blur-sm overflow-hidden flex flex-col"
          >
            <div className="mb-1 font-mono text-[10px] tracking-widest text-neon-cyan text-glow-cyan shrink-0">
              ◈ NEURAL TELEMETRY
            </div>
            <div className="flex-1 min-h-0">
              <TelemetryPanel data={data} latest={latest} connected={connected} />
            </div>
          </motion.section>

          {/* Agent — center top */}
          <motion.section
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="col-span-5 row-span-1 rounded-xl border border-border bg-card/60 backdrop-blur-sm flex flex-col overflow-hidden"
          >
            <div className="px-3 pt-2 pb-1 font-mono text-[10px] tracking-widest text-neon-purple text-glow-purple shrink-0">
              ◈ SYNAPSE AGENT
            </div>
            <div className="flex-1 min-h-0">
              <SynapseAgent messages={messages} status={status} isLoading={isLoading} onSend={sendMessage} />
            </div>
          </motion.section>

          {/* Alerts + Metrics — right top */}
          <motion.section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="col-span-3 row-span-1 rounded-xl border border-border bg-card/60 p-3 backdrop-blur-sm overflow-y-auto"
          >
            <div className="mb-2 font-mono text-[10px] tracking-widest text-neon-cyan text-glow-cyan">
              ◈ SYSTEM STATUS
            </div>
            <AlertMonitor latest={latest} />
            <div className="mt-3 space-y-2">
              {latest && (
                <>
                  <SystemMetric label="Synapse Activity" value={latest.synapseActivity} max={100} color="cyan" />
                  <SystemMetric label="Delta Wave" value={latest.deltaWave} max={40} color="purple" />
                  <SystemMetric label="Alpha Wave" value={latest.alphaWave} max={60} color="cyan" />
                  <SystemMetric label="Beta Wave" value={latest.betaWave} max={50} color="purple" />
                  <SystemMetric label="Gamma Wave" value={latest.gammaWave} max={30} color="cyan" />
                </>
              )}
            </div>
          </motion.section>

          {/* Neural graph — bottom */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="col-span-8 row-span-1 rounded-xl border border-border bg-card/60 p-3 backdrop-blur-sm overflow-hidden"
          >
            <div className="mb-1 font-mono text-[10px] tracking-widest text-neon-purple text-glow-purple">
              ◈ NEURAL PATHWAY MAP
            </div>
            <div className="h-[calc(100%-20px)]">
              <NeuralGraph nodes={nodes} edges={edges} />
            </div>
          </motion.section>
        </div>

        {/* Mobile/Tablet layout */}
        <div className="lg:hidden h-full p-2 overflow-y-auto">
          {activeTab === "telemetry" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-border bg-card/60 p-3 backdrop-blur-sm"
              style={{ minHeight: "calc(100vh - 120px)" }}
            >
              <div className="mb-2 font-mono text-[10px] tracking-widest text-neon-cyan text-glow-cyan">
                ◈ NEURAL TELEMETRY
              </div>
              <div style={{ height: "calc(100vh - 180px)" }}>
                <TelemetryPanel data={data} latest={latest} connected={connected} />
              </div>
            </motion.div>
          )}

          {activeTab === "agent" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-border bg-card/60 backdrop-blur-sm flex flex-col"
              style={{ height: "calc(100vh - 120px)" }}
            >
              <div className="px-3 pt-2 pb-1 font-mono text-[10px] tracking-widest text-neon-purple text-glow-purple shrink-0">
                ◈ SYNAPSE AGENT
              </div>
              <div className="flex-1 min-h-0">
                <SynapseAgent messages={messages} status={status} isLoading={isLoading} onSend={sendMessage} />
              </div>
            </motion.div>
          )}

          {activeTab === "graph" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2"
            >
              <div className="rounded-xl border border-border bg-card/60 p-3 backdrop-blur-sm">
                <div className="mb-1 font-mono text-[10px] tracking-widest text-neon-purple text-glow-purple">
                  ◈ NEURAL PATHWAY MAP
                </div>
                <div style={{ height: "300px" }}>
                  <NeuralGraph nodes={nodes} edges={edges} />
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card/60 p-3 backdrop-blur-sm">
                <div className="mb-2 font-mono text-[10px] tracking-widest text-neon-cyan text-glow-cyan">
                  ◈ SYSTEM STATUS
                </div>
                <AlertMonitor latest={latest} />
                <div className="mt-3 space-y-2">
                  {latest && (
                    <>
                      <SystemMetric label="Synapse Activity" value={latest.synapseActivity} max={100} color="cyan" />
                      <SystemMetric label="Delta Wave" value={latest.deltaWave} max={40} color="purple" />
                      <SystemMetric label="Alpha Wave" value={latest.alphaWave} max={60} color="cyan" />
                      <SystemMetric label="Beta Wave" value={latest.betaWave} max={50} color="purple" />
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Bottom status bar */}
      <footer className="relative z-10 flex items-center justify-between border-t border-border bg-surface/60 px-3 sm:px-6 py-1.5 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[8px] text-muted-foreground">
            NEURO-ADAPTIVE AI ENGINE
          </span>
          <span className="hidden sm:inline font-mono text-[8px] text-muted-foreground">
            |  REFRESH: {settings.refreshRate}ms
          </span>
          <span className="hidden sm:inline font-mono text-[8px] text-muted-foreground">
            |  WINDOW: {settings.chartWindow}pts
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[8px] text-neon-cyan/60">
            SYS NOMINAL
          </span>
          <span className="font-mono text-[8px] text-muted-foreground">
            MEM: {(45 + Math.random() * 15).toFixed(0)}%
          </span>
        </div>
      </footer>
    </div>
  );
}

function SystemMetric({ label, value, max, color }: { label: string; value: number; max: number; color: "cyan" | "purple" }) {
  const pct = Math.min(100, (value / max) * 100);
  const isCyan = color === "cyan";
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="font-mono text-[9px] text-muted-foreground">{label}</span>
        <span className={`font-mono text-[9px] font-bold tabular-nums ${isCyan ? "text-neon-cyan" : "text-neon-purple"}`}>
          {value.toFixed(1)}
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${isCyan ? "bg-neon-cyan" : "bg-neon-purple"}`}
          style={{ width: `${pct}%` }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>
    </div>
  );
}
