import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { motion } from "framer-motion";
import type { NeuralTelemetry } from "@/hooks/use-neuro-api";

interface TelemetryPanelProps {
  data: NeuralTelemetry[];
  latest: NeuralTelemetry | null;
  connected: boolean;
}

function MetricCard({ label, value, unit, color }: { label: string; value: number; unit: string; color: "cyan" | "purple" }) {
  const isCyan = color === "cyan";
  return (
    <div className={`rounded-lg border p-2.5 ${isCyan ? "border-neon-cyan/20 bg-neon-cyan-muted" : "border-neon-purple/20 bg-neon-purple-muted"}`}>
      <div className="font-mono text-[9px] tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className={`text-xl font-bold tabular-nums ${isCyan ? "text-neon-cyan text-glow-cyan" : "text-neon-purple text-glow-purple"}`}>
          {value.toFixed(1)}
        </span>
        <span className="font-mono text-[9px] text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}

export function TelemetryPanel({ data, latest, connected }: TelemetryPanelProps) {
  const chartData = useMemo(
    () =>
      data.map((d, i) => ({
        idx: i,
        pulse: Math.round(d.pulseFrequency * 10) / 10,
        load: Math.round(d.cognitiveLoad * 10) / 10,
        delta: Math.round(d.deltaWave * 10) / 10,
        theta: Math.round(d.thetaWave * 10) / 10,
        alpha: Math.round(d.alphaWave * 10) / 10,
        beta: Math.round(d.betaWave * 10) / 10,
        gamma: Math.round(d.gammaWave * 10) / 10,
      })),
    [data],
  );

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <motion.div
            className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-400" : "bg-destructive"}`}
            animate={connected ? { scale: [1, 1.3, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="font-mono text-[9px] tracking-widest text-muted-foreground">
            {connected ? "LIVE" : "OFF"}
          </span>
        </div>
        <span className="font-mono text-[9px] text-muted-foreground">
          {data.length} pts
        </span>
      </div>

      {/* Metric cards */}
      {latest && (
        <div className="grid grid-cols-2 gap-2 shrink-0">
          <MetricCard label="PULSE FREQ" value={latest.pulseFrequency} unit="Hz" color="cyan" />
          <MetricCard label="COG LOAD" value={latest.cognitiveLoad} unit="%" color="purple" />
        </div>
      )}

      {/* Main chart — explicit minimum height */}
      <div className="flex-1 min-h-[120px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradPurple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#b040ff" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#b040ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="idx" tick={false} axisLine={false} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: "#666" }} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1a1a2e",
                border: "1px solid #333",
                borderRadius: "6px",
                fontSize: "11px",
                fontFamily: "monospace",
              }}
              labelStyle={{ display: "none" }}
            />
            <Area type="monotone" dataKey="pulse" stroke="#00e5ff" fill="url(#gradCyan)" strokeWidth={2} dot={false} isAnimationActive={false} name="Pulse Hz" />
            <Area type="monotone" dataKey="load" stroke="#b040ff" fill="url(#gradPurple)" strokeWidth={2} dot={false} isAnimationActive={false} name="Load %" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Brain waves mini chart */}
      <div className="h-16 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 2, right: 4, left: -20, bottom: 0 }}>
            <XAxis dataKey="idx" tick={false} axisLine={false} />
            <YAxis domain={[0, 60]} tick={{ fontSize: 7, fill: "#555" }} axisLine={false} />
            <Line type="monotone" dataKey="alpha" stroke="#00bcd4" strokeWidth={1} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="beta" stroke="#9c27b0" strokeWidth={1} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="theta" stroke="#26a69a" strokeWidth={1} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="gamma" stroke="#ffc107" strokeWidth={1} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Wave labels */}
      <div className="flex flex-wrap gap-2 font-mono text-[8px] shrink-0">
        {[
          { label: "α Alpha", color: "#00bcd4" },
          { label: "β Beta", color: "#9c27b0" },
          { label: "θ Theta", color: "#26a69a" },
          { label: "γ Gamma", color: "#ffc107" },
        ].map((w) => (
          <div key={w.label} className="flex items-center gap-1">
            <div className="h-1 w-2.5 rounded-full" style={{ backgroundColor: w.color }} />
            <span className="text-muted-foreground">{w.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
