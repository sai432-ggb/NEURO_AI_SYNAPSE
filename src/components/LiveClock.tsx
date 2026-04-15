import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function LiveClock() {
  const [time, setTime] = useState("");
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    const update = () => {
      if (mounted.current) {
        setTime(new Date().toLocaleTimeString("en-US", { hour12: false }));
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => {
      mounted.current = false;
      clearInterval(interval);
    };
  }, []);

  // Render nothing on server to avoid hydration mismatch
  if (!time) return <span className="font-mono text-[10px] text-muted-foreground">--:--:--</span>;

  return (
    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{time}</span>
  );
}
