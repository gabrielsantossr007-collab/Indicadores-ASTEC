import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { playUiSound } from "@/lib/uiSound";

export const DONUT_COLORS = ["#b23a4e", "#6e9bff", "#e0637a", "#3d5c9e", "#d9c7a3", "#8a5a68"];

interface Props {
  data: { name: string; value: number }[];
  height?: number;
  centerLabel?: string;
  unit?: string;
  limit?: number;
  onSelect?: (name: string) => void;
  selected?: string;
}

export function Donut({ data, height = 210, centerLabel = "Total", unit = "", limit = 6, onSelect, selected }: Props) {
  const list = data.slice(0, limit);
  const rest = data.slice(limit).reduce((sum, item) => sum + item.value, 0);
  const chartData = rest > 0 ? [...list, { name: "Outros", value: rest }] : list;
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  if (!total) {
    return <p className="py-10 text-center text-sm text-mist">Sem dados para os filtros selecionados.</p>;
  }

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: height, height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius="66%"
              outerRadius="94%"
              paddingAngle={2.5}
              stroke="none"
              animationDuration={1300}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={DONUT_COLORS[index % DONUT_COLORS.length]}
                  opacity={selected && selected !== entry.name ? 0.35 : 1}
                  cursor={onSelect && entry.name !== "Outros" ? "pointer" : undefined}
                  onClick={() => {
                    if (onSelect && entry.name !== "Outros") playUiSound("chart");
                    onSelect?.(entry.name);
                  }}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload as { name: string; value: number };
                return (
                  <div className="rounded-lg border border-white/10 bg-[#0a1224]/95 px-3 py-2 text-xs shadow-xl">
                    <p className="text-ink">{item.name}</p>
                    <p className="num mt-0.5 text-mist">
                      {item.value.toLocaleString("pt-BR")} {unit} · {((item.value / total) * 100).toFixed(1)}%
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-2xl font-semibold text-ink">{total.toLocaleString("pt-BR")}</span>
          <span className="mt-0.5 text-[0.6rem] tracking-[0.18em] text-mist uppercase">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-2.5">
        {chartData.map((item, index) => (
          <li key={item.name} className="flex items-center justify-between gap-3 text-xs">
            {onSelect && item.name !== "Outros" ? (
              <button
                type="button"
                onClick={() => {
                  playUiSound("chart");
                  onSelect(item.name);
                }}
                className="group flex min-w-0 items-center gap-2 text-left"
              >
                <span className="size-1.5 shrink-0 rounded-full" style={{ background: DONUT_COLORS[index % DONUT_COLORS.length] }} />
                <span className={selected === item.name ? "truncate text-rose" : "truncate text-mist group-hover:text-ink"}>{item.name}</span>
              </button>
            ) : (
              <span className="flex min-w-0 items-center gap-2 text-mist">
                <span className="size-1.5 shrink-0 rounded-full" style={{ background: DONUT_COLORS[index % DONUT_COLORS.length] }} />
                <span className="truncate" title={item.name}>
                  {item.name}
                </span>
              </span>
            )}
            <span className="num shrink-0 text-ink">
              {item.value.toLocaleString("pt-BR")}
              <span className="ml-1 text-[0.62rem] text-mist/70">{((item.value / total) * 100).toFixed(0)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
