import { useMemo, useState } from "react";
import { MONTHS_SHORT, WEEKDAYS } from "@/lib/types";

interface Cell {
  date: string;
  count: number;
  weekday: number;
  week: number;
  month: number;
}

const CELL = 12;
const GAP = 3;

function colorFor(count: number, max: number) {
  if (count === 0) return "rgba(214,222,240,0.05)";
  const ratio = count / max;
  if (ratio <= 0.2) return "rgba(126,31,49,0.35)";
  if (ratio <= 0.4) return "rgba(140,38,57,0.55)";
  if (ratio <= 0.6) return "rgba(166,50,70,0.75)";
  if (ratio <= 0.8) return "rgba(196,72,94,0.9)";
  return "#e0637a";
}

export function Heatmap({ cells, max, onSelectMonth }: { cells: Cell[]; max: number; onSelectMonth?: (month: number) => void }) {
  const [hover, setHover] = useState<Cell | null>(null);
  const weeks = Math.max(...cells.map((cell) => cell.week)) + 1;
  const monthLabels = useMemo(() => {
    const firstWeek = new Map<number, number>();
    for (const cell of cells) {
      const current = firstWeek.get(cell.month);
      if (current === undefined || cell.week < current) firstWeek.set(cell.month, cell.week);
    }
    return [...firstWeek.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([month, week]) => ({ month, week }));
  }, [cells]);

  const activeDays = cells.filter((cell) => cell.count > 0).length;
  const total = cells.reduce((sum, cell) => sum + cell.count, 0);

  return (
    <div>
      <div className="flex items-center justify-between text-[0.68rem] text-mist">
        <span>
          <strong className="num font-semibold text-ink">{activeDays}</strong> dias com atendimento ·{" "}
          <strong className="num font-semibold text-ink">{total}</strong> visitas
        </span>
        <span className="hidden sm:block">{hover ? `${hover.date.split("-").reverse().join("/")} · ${hover.count} visita(s)` : "Passe o mouse nos dias"}</span>
      </div>
      <div className="mt-3 overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          <div className="relative ml-8 h-4" style={{ width: weeks * (CELL + GAP) }}>
            {monthLabels.map((label) => (
              <span
                key={label.month}
                className="absolute text-[0.58rem] tracking-wide text-mist/80 uppercase"
                style={{ left: label.week * (CELL + GAP) }}
              >
                {MONTHS_SHORT[label.month]}
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="relative w-6" style={{ height: 7 * (CELL + GAP) }}>
              {WEEKDAYS.map((day, index) =>
                index % 2 === 0 ? (
                  <span
                    key={day}
                    className="absolute right-0 text-[0.55rem] text-mist/60"
                    style={{ top: index * (CELL + GAP) - 2 }}
                  >
                    {day}
                  </span>
                ) : null,
              )}
            </div>
            <div className="relative" style={{ width: weeks * (CELL + GAP), height: 7 * (CELL + GAP) }}>
              {cells.map((cell) => {
                const readable = `${cell.date.split("-").reverse().join("/")} · ${cell.count} ${cell.count === 1 ? "visita" : "visitas"}`;
                return (
                  <button
                    key={cell.date}
                    type="button"
                    aria-label={readable}
                    className="absolute rounded-[2px] transition-transform duration-150 hover:scale-[1.35] hover:ring-1 hover:ring-white/40 focus-visible:ring-2 focus-visible:ring-rose focus-visible:outline-none"
                    style={{
                      left: cell.week * (CELL + GAP),
                      top: cell.weekday * (CELL + GAP),
                      width: CELL,
                      height: CELL,
                      background: colorFor(cell.count, max),
                    }}
                    onMouseEnter={() => setHover(cell)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(cell)}
                    onBlur={() => setHover(null)}
                    onClick={() => onSelectMonth?.(cell.month)}
                    title={readable}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[0.58rem] text-mist/70">
        <span className="mr-1">Menos</span>
        {[0, 0.2, 0.4, 0.6, 0.9, 1].map((ratio) => (
          <span key={ratio} className="size-2.5 rounded-[2px]" style={{ background: colorFor(ratio * max, max) }} />
        ))}
        <span className="ml-1">Mais</span>
      </div>
    </div>
  );
}
