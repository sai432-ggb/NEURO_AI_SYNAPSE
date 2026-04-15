/**
 * API hooks for Neuro-Adaptive AI Dashboard
 * Points to localhost:5000 — ready for MERN + Python microservice integration
 */

import { useState, useEffect, useCallback, useRef } from "react";

const API_BASE = "http://localhost:5000/api";
const WS_BASE = "ws://localhost:5000/api";

// ── Types ──────────────────────────────────────────────────────────
export interface NeuralTelemetry {
  timestamp: number;
  pulseFrequency: number;   // Hz, 0–100
  cognitiveLoad: number;    // %, 0–100
  synapseActivity: number;  // arbitrary units
  deltaWave: number;
  thetaWave: number;
  alphaWave: number;
  betaWave: number;
  gammaWave: number;
}

export type AgentStatus = "processing" | "adapting" | "resting" | "idle";

export interface AgentMessage {
  id: string;
  role: "user" | "agent" | "system";
  content: string;
  timestamp: number;
  status?: AgentStatus;
}

export interface NeuralNode {
  id: string;
  label: string;
  x: number;
  y: number;
  activity: number; // 0–1
  type: "input" | "hidden" | "output" | "processor";
}

export interface NeuralEdge {
  source: string;
  target: string;
  weight: number; // 0–1
}

// ── Simulated data generators (replace with real WS) ───────────────
function generateTelemetry(t: number): NeuralTelemetry {
  const base = Date.now();
  return {
    timestamp: base,
    pulseFrequency: 40 + Math.sin(t * 0.1) * 25 + Math.random() * 10,
    cognitiveLoad: 30 + Math.sin(t * 0.07 + 1) * 30 + Math.random() * 8,
    synapseActivity: 50 + Math.cos(t * 0.05) * 30 + Math.random() * 12,
    deltaWave: 15 + Math.sin(t * 0.03) * 10 + Math.random() * 5,
    thetaWave: 20 + Math.sin(t * 0.06 + 0.5) * 12 + Math.random() * 4,
    alphaWave: 35 + Math.cos(t * 0.04 + 1) * 15 + Math.random() * 6,
    betaWave: 25 + Math.sin(t * 0.08 + 2) * 10 + Math.random() * 5,
    gammaWave: 10 + Math.cos(t * 0.12) * 8 + Math.random() * 3,
  };
}

// ── useNeuroStream ─────────────────────────────────────────────────
export function useNeuroStream(maxPoints = 60) {
  const [data, setData] = useState<NeuralTelemetry[]>([]);
  const [connected, setConnected] = useState(false);
  const tickRef = useRef(0);

  useEffect(() => {
    // Try WebSocket first, fall back to simulation
    let ws: WebSocket | null = null;
    let fallbackInterval: ReturnType<typeof setInterval> | null = null;

    try {
      ws = new WebSocket(`${WS_BASE}/neuro-stream`);
      ws.onopen = () => setConnected(true);
      ws.onmessage = (e) => {
        const telemetry = JSON.parse(e.data) as NeuralTelemetry;
        setData((prev) => [...prev.slice(-(maxPoints - 1)), telemetry]);
      };
      ws.onerror = () => {
        // Fallback to simulated data
        ws?.close();
        startSimulation();
      };
      ws.onclose = () => setConnected(false);
    } catch {
      startSimulation();
    }

    function startSimulation() {
      setConnected(true);
      fallbackInterval = setInterval(() => {
        tickRef.current++;
        const t = generateTelemetry(tickRef.current);
        setData((prev) => [...prev.slice(-(maxPoints - 1)), t]);
      }, 500);
    }

    return () => {
      ws?.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, [maxPoints]);

  return { data, connected, latest: data[data.length - 1] ?? null };
}

// ── useAgentProcess ────────────────────────────────────────────────
export function useAgentProcess() {
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: "sys-1",
      role: "system",
      content: "Neural interface initialized. Synapse Agent online.",
      timestamp: Date.now(),
      status: "resting",
    },
  ]);
  const [status, setStatus] = useState<AgentStatus>("resting");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (content: string) => {
    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setStatus("processing");
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/agent-process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      if (res.ok) {
        const data = await res.json();
        setStatus("adapting");
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: `agent-${Date.now()}`,
              role: "agent",
              content: data.response ?? "Acknowledged.",
              timestamp: Date.now(),
              status: "adapting",
            },
          ]);
          setStatus("resting");
          setIsLoading(false);
        }, 600);
      } else {
        throw new Error("API error");
      }
    } catch {
      // Simulated response when backend isn't available
      setStatus("adapting");
      setTimeout(() => {
        const responses = [
          "Neural pathway analysis complete. Cognitive patterns suggest elevated engagement across prefrontal cortex regions.",
          "Synapse recalibration in progress. Adapting model weights based on incoming telemetry vectors.",
          "Pattern recognition module activated. Detected anomalous theta-wave fluctuation at node cluster C-7.",
          "Processing complete. Cognitive load has been redistributed across available neural pathways.",
          "Adaptive learning cycle initiated. Current synaptic efficiency: 94.7%.",
        ];
        setMessages((prev) => [
          ...prev,
          {
            id: `agent-${Date.now()}`,
            role: "agent",
            content: responses[Math.floor(Math.random() * responses.length)],
            timestamp: Date.now(),
            status: "adapting",
          },
        ]);
        setStatus("resting");
        setIsLoading(false);
      }, 1500 + Math.random() * 1000);
    }
  }, []);

  return { messages, status, isLoading, sendMessage };
}

// ── useNeuralGraph ─────────────────────────────────────────────────
export function useNeuralGraph(telemetry: NeuralTelemetry | null) {
  const [nodes] = useState<NeuralNode[]>([
    { id: "i1", label: "Sensor α", x: 80, y: 80, activity: 0, type: "input" },
    { id: "i2", label: "Sensor β", x: 80, y: 200, activity: 0, type: "input" },
    { id: "i3", label: "Sensor γ", x: 80, y: 320, activity: 0, type: "input" },
    { id: "h1", label: "Cortex A", x: 260, y: 100, activity: 0, type: "hidden" },
    { id: "h2", label: "Cortex B", x: 260, y: 240, activity: 0, type: "hidden" },
    { id: "h3", label: "Cortex C", x: 260, y: 370, activity: 0, type: "hidden" },
    { id: "p1", label: "Processor", x: 440, y: 170, activity: 0, type: "processor" },
    { id: "p2", label: "Analyzer", x: 440, y: 300, activity: 0, type: "processor" },
    { id: "o1", label: "Output", x: 620, y: 200, activity: 0, type: "output" },
  ]);

  const [edges] = useState<NeuralEdge[]>([
    { source: "i1", target: "h1", weight: 0 },
    { source: "i1", target: "h2", weight: 0 },
    { source: "i2", target: "h1", weight: 0 },
    { source: "i2", target: "h2", weight: 0 },
    { source: "i2", target: "h3", weight: 0 },
    { source: "i3", target: "h2", weight: 0 },
    { source: "i3", target: "h3", weight: 0 },
    { source: "h1", target: "p1", weight: 0 },
    { source: "h2", target: "p1", weight: 0 },
    { source: "h2", target: "p2", weight: 0 },
    { source: "h3", target: "p2", weight: 0 },
    { source: "p1", target: "o1", weight: 0 },
    { source: "p2", target: "o1", weight: 0 },
  ]);

  // Derive activity from telemetry
  const activeNodes = nodes.map((node) => {
    if (!telemetry) return node;
    let activity = 0;
    switch (node.type) {
      case "input":
        activity = (telemetry.pulseFrequency / 100) * (0.7 + Math.random() * 0.3);
        break;
      case "hidden":
        activity = (telemetry.cognitiveLoad / 100) * (0.6 + Math.random() * 0.4);
        break;
      case "processor":
        activity = (telemetry.synapseActivity / 100) * (0.5 + Math.random() * 0.5);
        break;
      case "output":
        activity = ((telemetry.pulseFrequency + telemetry.cognitiveLoad) / 200) * (0.6 + Math.random() * 0.4);
        break;
    }
    return { ...node, activity: Math.min(1, Math.max(0, activity)) };
  });

  const activeEdges = edges.map((edge) => {
    const sourceNode = activeNodes.find((n) => n.id === edge.source);
    const targetNode = activeNodes.find((n) => n.id === edge.target);
    const weight = sourceNode && targetNode ? (sourceNode.activity + targetNode.activity) / 2 : 0;
    return { ...edge, weight };
  });

  return { nodes: activeNodes, edges: activeEdges };
}
