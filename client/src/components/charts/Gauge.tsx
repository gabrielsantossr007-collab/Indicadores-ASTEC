import { motion, useReducedMotion } from "framer-motion";
import { CountUp } from "@/components/ui-kit/CountUp";

interface Props {
  value: number;
  size?: number;
  label?: string;
  caption?: string;
  tone?: "wine" | "steel" | "rose";
  target?: number;
  display?: string;
}

const tones = {
  wine: { from: "#6d1a2b", to: "#e0637a" },
  steel: { from: "#1e3566", to: "#8fb4ff" },
  rose: { from: "#7e1f31", to: "#f2a3b1" },
};

export function Gauge({ value, size = 200, label, caption, tone = "wine", target, display }: Props) {
  const reduce = useReducedMotion();
  const stroke = size * 0.075;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.75;
  const progress = Math.max(0, Math.min(100, value)) / 100;
  const gradientId = `gauge-${tone}`;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-[225deg]" aria-hidden>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={tones[tone].from} />
              <stop offset="100%" stopColor={tones[tone].to} />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(214,222,240,0.07)"
            strokeWidth={stroke}
            strokeDasharray={`${arc} ${circumference}`}
            strokeLinecap="round"
          />
          {target !== undefined ? (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(217,199,163,0.55)"
              strokeWidth={stroke + 2}
              strokeDasharray={`2 ${circumference}`}
              strokeDashoffset={-arc * (target / 100)}
              strokeLinecap="butt"
            />
          ) : null}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${arc} ${circumference}`}
            initial={{ strokeDashoffset: reduce ? arc * (1 - progress) : arc }}
            whileInView={{ strokeDashoffset: arc * (1 - progress) }}
            viewport={{ once: true }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {display ? (
            <span className="num text-4xl font-semibold text-mist">{display}</span>
          ) : (
            <div className="flex items-baseline">
              <CountUp value={value} decimals={1} className="num text-4xl font-semibold text-ink" />
              <span className="ml-0.5 text-lg text-mist">%</span>
            </div>
          )}
          {label ? <span className="mt-1 text-[0.62rem] tracking-[0.22em] text-mist uppercase">{label}</span> : null}
        </div>
      </div>
      {caption ? <p className="mt-1 text-center text-[0.7rem] text-mist">{caption}</p> : null}
      {target !== undefined ? (
        <p className="mt-1 text-center text-[0.62rem] text-[#d9c7a3]/80">Meta de referência: {target}%</p>
      ) : null}
    </div>
  );
}
