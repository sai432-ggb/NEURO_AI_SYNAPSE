import { motion } from "framer-motion";
import type { NeuralNode, NeuralEdge } from "@/hooks/use-neuro-api";

interface NeuralGraphProps {
  nodes: NeuralNode[];
  edges: NeuralEdge[];
}

export function NeuralGraph({ nodes, edges }: NeuralGraphProps) {
  const getNodeColor = (node: NeuralNode) => {
    const a = node.activity;
    switch (node.type) {
      case "input": return `oklch(${0.5 + a * 0.35} ${0.1 + a * 0.1} 195)`;
      case "hidden": return `oklch(${0.4 + a * 0.35} ${0.1 + a * 0.15} 270)`;
      case "processor": return `oklch(${0.5 + a * 0.3} ${0.1 + a * 0.15} 300)`;
      case "output": return `oklch(${0.5 + a * 0.35} ${0.15 + a * 0.08} 195)`;
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg">
      <svg
        viewBox="0 0 720 440"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Edges */}
        {edges.map((edge) => {
          const src = nodes.find((n) => n.id === edge.source);
          const tgt = nodes.find((n) => n.id === edge.target);
          if (!src || !tgt) return null;

          const midX = (src.x + tgt.x) / 2;
          const offset = ((src.y + tgt.y) % 40) - 20;
          const midY = (src.y + tgt.y) / 2 + offset;
          const opacity = 0.15 + edge.weight * 0.6;

          return (
            <g key={`${edge.source}-${edge.target}`}>
              <path
                d={`M ${src.x} ${src.y} Q ${midX} ${midY} ${tgt.x} ${tgt.y}`}
                fill="none"
                stroke={edge.weight > 0.5 ? "#00e5ff" : "#b040ff"}
                strokeWidth={1 + edge.weight * 2}
                strokeDasharray="6 4"
                opacity={opacity}
                style={{
                  animation: `neural-flow ${1.5 - edge.weight * 0.5}s linear infinite`,
                }}
              />
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const outerR = 18 + node.activity * 6;
          const innerR = 8 + node.activity * 4;
          const color = getNodeColor(node);

          return (
            <g key={node.id} filter="url(#glow)">
              {/* Outer ring */}
              <circle
                cx={node.x}
                cy={node.y}
                r={outerR}
                fill="none"
                stroke={color}
                strokeWidth={1}
                opacity={0.3 + node.activity * 0.4}
              />
              {/* Core */}
              <circle
                cx={node.x}
                cy={node.y}
                r={innerR}
                fill={color}
                opacity={0.6 + node.activity * 0.4}
              />
              {/* Label */}
              <text
                x={node.x}
                y={node.y + 32}
                textAnchor="middle"
                fill="#777"
                fontSize="10"
                fontFamily="monospace"
              >
                {node.label}
              </text>
              {/* Activity % */}
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fill="#eee"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {Math.round(node.activity * 100)}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
