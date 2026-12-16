import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { playUiSound } from "@/lib/uiSound";

interface Item {
  name: string;
  value: number;
}

interface Props {
  items: Item[];
  max?: number;
  limit?: number;
  unit?: string;
  color?: "wine" | "steel" | "rose";
  showRank?: boolean;
  onSelect?: (name: string) => void;
  selected?: string;
  compact?: boolean;
}

const palette = {
  wine: "linear-gradient(90deg, #5e1626 0%, #a33146 55%, #d4546a 100%)",
  steel: "linear-gradient(90deg, #1d3566 0%, #2f56a5 55%, #6e9bff 100%)",
  rose: "linear-gradient(90deg, #6a1c2c 0%, #b23a4e 55%, #e88ba0 100%)",
};

export function RankingBars({
  items,
  max,
  limit = 10,
  unit = "",
  color = "wine",
  showRank = true,
  onSelect,
  selected,
  compact = false,
}: Props) {
  const list = items.slice(0, limit);
  const top = max ?? Math.max(1, ...list.map((item) => item.value));
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const activeSelection = selected && selected !== "all" ? selected : undefined;

  if (!list.length) {
    return <p className="py-10 text-center text-sm text-mist">Sem dados para os filtros selecionados.</p>;
  }

  return (
    <ol className={cn("space-y-3", compact && "space-y-2.5")}>
      {list.map((item, index) => (
        <li key={item.name}>
          <button
            type="button"
            onClick={() => {
              if (onSelect) playUiSound(unit === "períodos" || unit === "dias" ? "client" : "chart");
              onSelect?.(item.name);
            }}
            disabled={!onSelect}
            className={cn(
              "group w-full text-left",
              onSelect && "cursor-pointer",
              activeSelection === item.name && "opacity-100",
            )}
          >
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-baseline gap-2.5">
                {showRank ? (
                  <span
                    className={cn(
                      "num w-5 shrink-0 text-[0.68rem] font-semibold",
                      index < 3 ? "text-wine-bright" : "text-mist/60",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                ) : null}
                <span
                  className={cn(
                    "truncate text-[0.82rem] font-medium text-ink/90 transition-colors group-hover:text-white",
                    activeSelection === item.name && "text-rose",
                  )}
                  title={item.name}
                >
                  {item.name}
                </span>
              </span>
              <span className="num shrink-0 text-[0.78rem] font-semibold text-ink">
                {item.value.toLocaleString("pt-BR")}
                <span className="ml-0.5 text-[0.62rem] font-normal text-mist">{unit}</span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.045]">
                <motion.div
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full transition-[filter,opacity] duration-300",
                    activeSelection === item.name && "shadow-[0_0_18px_rgba(224,99,122,0.95)] brightness-150",
                    activeSelection && activeSelection !== item.name && "opacity-30",
                  )}
                  style={{ background: palette[color] }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${Math.max(2, (item.value / top) * 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, delay: 0.05 * index, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <span className="num w-9 shrink-0 text-right text-[0.62rem] text-mist/70">
                {((item.value / total) * 100).toFixed(1)}%
              </span>
            </div>
          </button>
        </li>
      ))}
    </ol>
  );
}
