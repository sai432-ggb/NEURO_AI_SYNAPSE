import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AgentMessage, AgentStatus } from "@/hooks/use-neuro-api";

interface SynapseAgentProps {
  messages: AgentMessage[];
  status: AgentStatus;
  isLoading: boolean;
  onSend: (message: string) => void;
}

const statusConfig: Record<AgentStatus, { label: string; color: string; glow: string }> = {
  processing: { label: "PROCESSING", color: "bg-neon-cyan", glow: "glow-cyan-sm" },
  adapting: { label: "ADAPTING", color: "bg-neon-purple", glow: "glow-purple-sm" },
  resting: { label: "RESTING", color: "bg-emerald-500", glow: "" },
  idle: { label: "IDLE", color: "bg-muted-foreground", glow: "" },
};

export function SynapseAgent({ messages, status, isLoading, onSend }: SynapseAgentProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const s = statusConfig[status];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSend(input.trim());
    setInput("");
  };

  return (
    <div className="flex h-full flex-col">
      {/* Status bar */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-2">
        <div className="flex items-center gap-2">
          <motion.div
            className={`h-2.5 w-2.5 rounded-full ${s.color} ${s.glow}`}
            animate={status === "processing" ? { scale: [1, 1.4, 1] } : status === "adapting" ? { opacity: [1, 0.5, 1] } : {}}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          <span className="font-mono text-[10px] tracking-widest text-muted-foreground">{s.label}</span>
        </div>
        <div className="ml-auto font-mono text-[10px] text-muted-foreground">
          SYNAPSE AGENT v2.4.1
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 font-mono text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-neon-cyan-muted text-foreground border border-neon-cyan/30"
                    : msg.role === "system"
                    ? "bg-muted text-muted-foreground italic"
                    : "bg-neon-purple-muted text-foreground border border-neon-purple/30"
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-muted-foreground"
          >
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-neon-purple"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
            <span className="font-mono text-[10px]">Neural processing...</span>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-border p-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter neural command..."
            className="flex-1 rounded-md border border-border bg-input px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-neon-cyan focus:outline-none focus:ring-1 focus:ring-neon-cyan/50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="rounded-md bg-primary px-4 py-2 font-mono text-xs font-medium text-primary-foreground transition-all hover:glow-cyan-sm disabled:opacity-40"
          >
            SEND
          </button>
        </div>
      </form>
    </div>
  );
}
