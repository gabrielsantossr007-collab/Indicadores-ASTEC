import { cn } from "@/lib/utils";

interface Props {
  rows: string[];
  cols: string[];
  matrix: number[][];
  max: number;
  onCell?: (row: string, col: string) => void;
  activeRow?: string;
  activeCol?: string;
}

export function Matrix({ rows, cols, matrix, max, onCell, activeRow, activeCol }: Props) {
  if (!rows.length || !cols.length) {
    return <p className="py-10 text-center text-sm text-mist">Sem dados para os filtros selecionados.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1 text-[0.68rem]">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-transparent" />
            {cols.map((col) => (
              <th key={col} className="pb-2 text-center font-medium text-mist" title={col}>
                <span className="line-clamp-2 block max-w-[86px] leading-tight">{col}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row}>
              <th
                className={cn(
                  "sticky left-0 z-10 max-w-[160px] truncate bg-[#0a1224] pr-3 text-left font-medium text-mist",
                  activeRow === row && "text-rose",
                )}
                title={row}
              >
                {row}
              </th>
              {cols.map((col, colIndex) => {
                const value = matrix[rowIndex][colIndex];
                const intensity = value / max;
                return (
                  <td key={col} className="p-0">
                    <button
                      type="button"
                      onClick={() => onCell?.(row, col)}
                      disabled={!onCell || value === 0}
                      title={`${row} × ${col}: ${value} reclamação(ões)`}
                      className={cn(
                        "num flex h-9 w-full min-w-[44px] items-center justify-center rounded-md border border-white/5 text-[0.7rem] font-semibold transition-transform duration-150",
                        value > 0 ? "text-white hover:scale-105 hover:border-white/30" : "text-mist/30",
                        activeRow === row && activeCol === col && "ring-1 ring-rose",
                      )}
                      style={{
                        background: value === 0 ? "rgba(255,255,255,0.02)" : `rgba(178,58,78,${0.18 + intensity * 0.72})`,
                      }}
                    >
                      {value || "·"}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
