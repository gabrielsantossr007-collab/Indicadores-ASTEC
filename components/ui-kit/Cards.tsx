import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  actions,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
        {eyebrow ? (
          <div className="mb-3 flex items-center gap-3">
            <span className={cn("h-px w-8 bg-gradient-to-r from-wine-bright to-transparent", align === "center" && "hidden")} />
            <span className="eyebrow">{eyebrow}</span>
          </div>
        ) : null}
        <h2 className="text-3xl leading-[1.08] font-semibold text-ink md:text-[2.6rem]">{title}</h2>
        {description ? <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist md:text-[0.95rem]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function ChartCard({
  title,
  subtitle,
  children,
  actions,
  className,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
  footer?: ReactNode;
}) {
  return (
    <div className={cn("panel panel-hover grain flex h-full min-w-0 flex-col overflow-hidden p-5 md:p-6", className)}>
      <div className="relative z-10 mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-ink md:text-[1.35rem]">{title}</h3>
          {subtitle ? <p className="mt-1 text-xs leading-relaxed text-mist">{subtitle}</p> : null}
        </div>
        {actions}
      </div>
      <div className="relative z-10 min-w-0 flex-1">{children}</div>
      {footer ? <div className="relative z-10 mt-4 border-t border-white/5 pt-3 text-xs text-mist">{footer}</div> : null}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  decimals = 0,
  suffix,
  display,
  hint,
  icon: Icon,
  spark,
  accent = "wine",
  delay = 0,
  onClick,
}: {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  display?: string;
  hint?: ReactNode;
  icon: LucideIcon;
  spark?: number[];
  accent?: "wine" | "steel" | "rose";
  delay?: number;
  onClick?: () => void;
}) {
  const [highlighted, setHighlighted] = useState(false);
  const accentMap = {
    wine: { text: "text-wine-bright", bg: "bg-wine/15", stroke: "#b23a4e", glow: "rgba(178,58,78,0.5)" },
    steel: { text: "text-steel", bg: "bg-steel/10", stroke: "#6e9bff", glow: "rgba(110,155,255,0.4)" },
    rose: { text: "text-rose", bg: "bg-rose/10", stroke: "#e0637a", glow: "rgba(224,99,122,0.4)" },
  }[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay }}
      onClick={() => {
        if (!onClick) return;
        setHighlighted(true);
        window.setTimeout(() => setHighlighted(false), 900);
        onClick();
      }}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (event) => { if (event.key === "Enter" || event.key === " ") onClick(); } : undefined}
      className={cn(
        "panel panel-hover grain group relative min-w-0 overflow-hidden p-5 transition-shadow duration-300",
        onClick && "cursor-pointer",
        highlighted && "ring-2 ring-rose/70 shadow-[0_0_34px_rgba(224,99,122,0.42)]",
      )}
    >
      <div
        className="pointer-events-none absolute -top-16 -right-10 h-36 w-36 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-50"
        style={{ background: accentMap.glow }}
      />
      <div className="relative z-10 flex items-start justify-between">
        <span className="eyebrow text-[0.6rem] tracking-[0.22em]">{label}</span>
        <span className={cn("flex size-8 items-center justify-center rounded-lg border border-white/5", accentMap.bg)}>
          <Icon className={cn("size-4", accentMap.text)} strokeWidth={1.7} />
        </span>
      </div>
      <div className="relative z-10 mt-4 flex items-baseline gap-1.5">
        {display ? (
          <span className="num text-[2.15rem] leading-none font-semibold text-mist">{display}</span>
        ) : (
          <CountUp value={value} decimals={decimals} className="num text-[2.15rem] leading-none font-semibold text-ink" />
        )}
        {suffix ? <span className="text-sm font-medium text-mist">{suffix}</span> : null}
      </div>
      <div className="relative z-10 mt-2 flex items-end justify-between gap-3">
        <div className="text-[0.7rem] leading-relaxed text-mist">{hint}</div>
        {spark && spark.length > 1 ? <Sparkline data={spark} stroke={accentMap.stroke} /> : null}
      </div>
    </motion.div>
  );
}

export function Sparkline({ data, stroke, width = 74, height = 28 }: { data: number[]; stroke: string; width?: number; height?: number }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * (height - 4) - 2;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const id = `spark-${stroke.replace("#", "")}`;
  return (
    <svg width={width} height={height} className="shrink-0 overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.35" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${points.join(" ")} ${width},${height}`} fill={`url(#${id})`} />
      <motion.polyline
        points={points.join(" ")}
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
    </svg>
  );
}

export function LegendDot({ color, label, value }: { color: string; label: string; value?: string | number }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="flex items-center gap-2 text-mist">
        <span className="size-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      {value !== undefined ? <span className="num font-medium text-ink">{value}</span> : null}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/10 bg-white/[0.015] p-6 text-center">
      <p className="text-sm text-mist">{message}</p>
      <p className="text-[0.7rem] text-mist/70">Ajuste os filtros para visualizar os indicadores.</p>
    </div>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "wine" | "steel" | "success" }) {
  const tones = {
    neutral: "border-white/10 bg-white/[0.03] text-mist",
    wine: "border-wine-bright/30 bg-wine/15 text-rose",
    steel: "border-steel/30 bg-steel/10 text-steel",
    success: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  }[tone];
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.65rem] font-medium tracking-wide", tones)}>{children}</span>;
}
