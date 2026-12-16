import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MONTHS, MONTHS_SHORT } from "@/lib/types";

interface Props {
  monthly: { days: number[]; trips: number[] };
  height?: number;
  onSelectMonth?: (month: number) => void;
  selectedMonth?: number | null;
  highlightSeries?: "periodos" | "dias" | null;
}

export function VisitsChart({ monthly, height = 300, onSelectMonth, selectedMonth, highlightSeries }: Props) {
  const data = MONTHS.map((month, index) => ({
    month: MONTHS_SHORT[index],
    full: month,
    periodos: monthly.trips[index],
    dias: monthly.days[index],
  }));

  return (
    <div style={{ height }} className="chart-shell">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="26%">
          <defs>
            <linearGradient id="barWine" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c04a5f" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#6d1a2b" stopOpacity={0.55} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="rgba(214,222,240,0.06)" strokeDasharray="3 6" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#8d97ad", fontSize: 10, fontFamily: "Manrope" }}
            tickFormatter={(value, index) => (selectedMonth === index + 1 ? `• ${value}` : value)}
            onClick={(event) => {
              const index = Number(event?.index);
              if (Number.isInteger(index) && onSelectMonth) onSelectMonth(index + 1);
            }}
            dy={6}
          />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "#7c869c", fontSize: 10 }} width={40} />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const item = payload[0].payload as { full: string; periodos: number; dias: number };
              return (
                <div className="rounded-xl border border-white/10 bg-[#0a1224]/95 px-4 py-3 shadow-2xl backdrop-blur">
                  <p className="mb-2 font-display text-base text-ink">{item.full}</p>
                  <p className="flex items-center justify-between gap-6 text-xs text-mist">
                    <span className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-wine-bright" /> Períodos
                    </span>
                    <span className="num font-semibold text-ink">{item.periodos}</span>
                  </p>
                  <p className="mt-1 flex items-center justify-between gap-6 text-xs text-mist">
                    <span className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-steel" /> Dias em campo
                    </span>
                    <span className="num font-semibold text-ink">{item.dias}</span>
                  </p>
                  <p className="mt-2 border-t border-white/5 pt-2 text-[0.65rem] text-mist/70" aria-label={`Mês ${label}`}>
                    {(item.dias / Math.max(1, item.periodos)).toFixed(1)} dias por período
                  </p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="periodos"
            name="Períodos"
            fill="url(#barWine)"
            opacity={highlightSeries === "dias" ? 0.22 : 1}
            radius={[5, 5, 0, 0]}
            maxBarSize={34}
            animationDuration={1400}
            animationEasing="ease-out"
            onClick={(_, index) => {
              if (onSelectMonth && typeof index === "number") onSelectMonth(index + 1);
            }}
          />
          <Line
            type="monotone"
            dataKey="dias"
            name="Dias em campo"
            stroke="#6e9bff"
            strokeWidth={highlightSeries === "dias" ? 4.5 : highlightSeries === "periodos" ? 1.2 : 2}
            strokeOpacity={highlightSeries === "periodos" ? 0.28 : 1}
            dot={{ r: highlightSeries === "dias" ? 5 : 3, fill: "#0a1224", stroke: "#6e9bff", strokeWidth: 2 }}
            activeDot={{ r: 5, fill: "#6e9bff" }}
            animationDuration={1700}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 border-t border-white/5 pt-3 text-[0.65rem] text-mist">
        <span className={highlightSeries === "periodos" ? "animate-pulse rounded-full bg-wine/25 px-2 py-1 font-semibold text-rose shadow-[0_0_26px_rgba(224,99,122,0.8)]" : "rounded-full px-2 py-1 transition-opacity"}>
          <span className="mr-1.5 inline-block size-1.5 rounded-full bg-wine-bright" /> Períodos de visita
        </span>
        <span className={highlightSeries === "dias" ? "animate-pulse rounded-full bg-steel/20 px-2 py-1 font-semibold text-steel shadow-[0_0_26px_rgba(110,155,255,0.85)]" : "rounded-full px-2 py-1 transition-opacity"}>
          <span className="mr-1.5 inline-block size-1.5 rounded-full bg-steel" /> Dias em campo
        </span>
      </div>
    </div>
  );
}
