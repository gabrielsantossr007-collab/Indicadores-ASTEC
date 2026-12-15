import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MONTHS_SHORT } from "@/lib/types";

interface Props {
  data: { month: number; rate: number | null; within?: number; closed?: number; proceed?: number; total?: number }[];
  target?: number;
  color?: string;
  height?: number;
  label?: string;
  mode?: "sla" | "ett";
  onSelectMonth?: (month: number) => void;
  selectedMonth?: number | null;
}

export function RateLine({ data, target, color = "#b23a4e", height = 240, label = "SLA", mode = "sla", onSelectMonth, selectedMonth }: Props) {
  const chartData = data.map((item) => ({
    ...item,
    name: MONTHS_SHORT[item.month - 1],
    rate: item.rate === null ? null : Number(item.rate.toFixed(1)),
  }));

  return (
    <div style={{ height }} className="chart-shell">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={chartData} margin={{ top: 12, right: 10, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="rgba(214,222,240,0.06)" strokeDasharray="3 6" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#8d97ad", fontSize: 10 }}
            tickFormatter={(value, index) => (selectedMonth === data[index]?.month ? `• ${value}` : value)}
            onClick={(event) => {
              const index = Number(event?.index);
              if (Number.isInteger(index) && onSelectMonth) onSelectMonth(data[index].month);
            }}
            dy={6}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#7c869c", fontSize: 10 }}
            width={44}
            tickFormatter={(value) => `${value}%`}
          />
          {target !== undefined ? (
            <ReferenceLine
              y={target}
              stroke="rgba(217,199,163,0.45)"
              strokeDasharray="4 5"
              label={{ value: `meta ${target}%`, position: "insideTopRight", fill: "#d9c7a3", fontSize: 9 }}
            />
          ) : null}
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const item = payload[0].payload as {
                name: string;
                rate: number | null;
                within?: number;
                closed?: number;
                proceed?: number;
                total?: number;
              };
              if (item.rate === null) return null;
              return (
                <div className="rounded-lg border border-white/10 bg-[#0a1224]/95 px-3 py-2 text-xs shadow-xl">
                  <p className="font-display text-sm text-ink">{item.name}</p>
                  <p className="num mt-1 text-mist">
                    {label}: <span className="font-semibold text-ink">{item.rate}%</span>
                  </p>
                  <p className="num text-[0.65rem] text-mist/70">
                    {mode === "sla" ? `${item.within ?? 0} de ${item.closed ?? 0} CRMs` : `${item.proceed ?? 0} de ${item.total ?? 0} envios`}
                  </p>
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="rate"
            stroke={color}
            strokeWidth={2.2}
            connectNulls={false}
            dot={{ r: 3, fill: "#0a1224", stroke: color, strokeWidth: 2 }}
            activeDot={{ r: 5, fill: color }}
            animationDuration={1500}
            onClick={(_, payload) => {
              const month = (payload as { month?: number } | undefined)?.month;
              if (month && onSelectMonth) onSelectMonth(month);
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
