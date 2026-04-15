import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const bootLines = [
  { text: "Initializing neural interface...", delay: 0 },
  { text: "Loading synapse drivers v2.4.1", delay: 300 },
  { text: "Calibrating cognitive sensors", delay: 600 },
  { text: "Establishing telemetry stream", delay: 900 },
  { text: "Neural pathway mapping active", delay: 1200 },
  { text: "System ready. Welcome, Operator.", delay: 1600 },
];

export function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    bootLines.forEach((line, i) => {
      timers.push(
        setTimeout(() => setVisibleLines(i + 1), line.delay)
      );
    });
    timers.push(
      setTimeout(() => onComplete(), 2400)
    );
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background">
      <div className="max-w-md w-full px-8">
        <div className="mb-6 font-mono text-sm font-bold tracking-widest text-neon-cyan text-glow-cyan">
          NEURO<span className="text-neon-purple">DASH</span>
        </div>

        <div className="space-y-2">
          {bootLines.slice(0, visibleLines).map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2"
            >
              <span className="text-neon-cyan font-mono text-[10px]">▸</span>
              <span className="font-mono text-xs text-muted-foreground">{line.text}</span>
              {i === bootLines.length - 1 && visibleLines === bootLines.length && (
                <span className="text-neon-cyan font-mono text-[10px]">✓</span>
              )}
            </motion.div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-6 h-1 w-full rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-neon-cyan glow-cyan-sm"
            initial={{ width: "0%" }}
            animate={{ width: `${(visibleLines / bootLines.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}
