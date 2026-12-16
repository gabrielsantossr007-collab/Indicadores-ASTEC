import { Filter, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { playUiSound } from "@/lib/uiSound";
import { cn } from "@/lib/utils";

export function FilterableValue({ value, children, onFilter, onClear, className }: { value: string; children?: ReactNode; onFilter: () => void; onClear?: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [open]);
  return (
    <span className={cn("relative inline-flex min-w-0 max-w-full", className)} onContextMenu={(event) => { event.preventDefault(); playUiSound("menu"); setOpen(true); }}>
      <button type="button" className="max-w-full truncate text-left hover:text-rose" onClick={() => { playUiSound("client"); onFilter(); }} title={`${value} · clique para filtrar`}>
        {children ?? value}
      </button>
      {open ? (
        <span className="absolute top-full left-0 z-[90] mt-2 min-w-44 rounded-xl border border-white/10 bg-[#0a1224] p-1.5 text-[0.7rem] shadow-2xl" onClick={(event) => event.stopPropagation()}>
          <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-mist hover:bg-white/5 hover:text-ink" onClick={() => { onFilter(); setOpen(false); }}><Filter className="size-3.5 text-rose" /> Filtrar: {value}</button>
          {onClear ? <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-mist hover:bg-white/5 hover:text-ink" onClick={() => { onClear(); setOpen(false); }}><X className="size-3.5" /> Limpar este filtro</button> : null}
        </span>
      ) : null}
    </span>
  );
}
