import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Filter, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDashboard } from "@/context/DashboardContext";
import { MONTHS_SHORT } from "@/lib/types";
import { cn } from "@/lib/utils";
import { playUiSound } from "@/lib/uiSound";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel = "Todos",
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  allLabel?: string;
  className?: string;
}) {
  const displayValue = value === "all" ? "" : value;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const allOption = { value: "all", label: allLabel };
  const listOptions = options.some((option) => option.value === "all") ? options : [allOption, ...options];
  const visibleOptions = listOptions
    .filter((option) => option.value !== value)
    .filter((option) => !query || option.label.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR")))
    .slice(0, 80);

  return (
    <label className={cn("group block", className)}>
      <span className="mb-1.5 block text-[0.58rem] tracking-[0.2em] text-mist/60 uppercase">{label}</span>
      <div ref={rootRef} className="relative">
        <input
          value={displayValue}
          onChange={(event) => {
            const next = event.target.value.trim();
            setQuery(next);
            setOpen(true);
            onChange(next || "all");
          }}
          onFocus={(event) => {
            event.currentTarget.select();
            setQuery("");
            setOpen(true);
          }}
          placeholder={allLabel}
          aria-label={`Filtrar por ${label.toLowerCase()}`}
          className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.025] px-3 text-[0.78rem] text-ink outline-none transition-colors placeholder:text-mist/55 hover:border-white/20 focus:border-wine-bright/50 focus:ring-1 focus:ring-wine-bright/20"
        />
        {open && visibleOptions.length ? (
          <div className="absolute left-0 right-0 top-[calc(100%+0.35rem)] z-[80] max-h-56 overflow-y-auto rounded-lg border border-white/10 bg-[#0b1426] p-1 shadow-2xl">
            {visibleOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(option.value);
                  setQuery("");
                  setOpen(false);
                }}
                className="block w-full rounded-md px-2.5 py-2 text-left text-[0.72rem] text-mist transition-colors hover:bg-wine/20 hover:text-ink"
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </label>
  );
}

const QUICK_PERIODS = [
  { label: "Ano todo", from: 1, to: 12 },
  { label: "1º tri", from: 1, to: 3 },
  { label: "2º tri", from: 4, to: 6 },
  { label: "3º tri", from: 7, to: 9 },
  { label: "4º tri", from: 10, to: 12 },
];

export function FilterBar() {
  const { filters, setFilter: rawSetFilter, resetFilters: rawResetFilters, options, activeFilters, insights } = useDashboard();
  const [open, setOpen] = useState(false);
  const setFilter = <K extends keyof typeof filters>(key: K, value: (typeof filters)[K]) => {
    playUiSound("filter");
    rawSetFilter(key, value);
  };
  const resetFilters = () => {
    playUiSound("tap");
    rawResetFilters();
  };

  const activePeriod = QUICK_PERIODS.find((p) => p.from === filters.monthFrom && p.to === filters.monthTo);

  const chips: { key: string; label: string; onRemove: () => void }[] = [];
  if (filters.tech !== "all") chips.push({ key: "tech", label: filters.tech, onRemove: () => setFilter("tech", "all") });
  if (filters.client !== "all") chips.push({ key: "client", label: filters.client, onRemove: () => setFilter("client", "all") });
  if (filters.city !== "all") chips.push({ key: "city", label: filters.city, onRemove: () => setFilter("city", "all") });
  if (filters.crm !== "all") chips.push({ key: "crm", label: `CRM ${filters.crm}`, onRemove: () => setFilter("crm", "all") });
  if (filters.origin !== "all") chips.push({ key: "origin", label: filters.origin, onRemove: () => setFilter("origin", "all") });
  if (filters.motive !== "all") chips.push({ key: "motive", label: filters.motive, onRemove: () => setFilter("motive", "all") });
  if (filters.product !== "all") chips.push({ key: "product", label: filters.product, onRemove: () => setFilter("product", "all") });
  if (filters.defect !== "all") chips.push({ key: "defect", label: filters.defect, onRemove: () => setFilter("defect", "all") });
  if (filters.sla !== "all") chips.push({ key: "sla", label: `SLA: ${filters.sla}`, onRemove: () => setFilter("sla", "all") });
  if (filters.year !== "all") chips.push({ key: "year", label: `Ano: ${filters.year}`, onRemove: () => setFilter("year", "all") });
  if (filters.monthFrom !== 1 || filters.monthTo !== 12)
    chips.push({
      key: "period",
      label: `${MONTHS_SHORT[filters.monthFrom - 1]} – ${MONTHS_SHORT[filters.monthTo - 1]}`,
      onRemove: () => {
        setFilter("monthFrom", 1);
        setFilter("monthTo", 12);
      },
    });

  return (
    <div id="dashboard-filter-bar" className="sticky top-16 z-30 -mx-4 border-y border-white/[0.06] bg-[#060b18]/88 px-4 py-3 backdrop-blur-xl md:mx-0 md:rounded-2xl md:border md:px-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            playUiSound("menu");
            setOpen((value) => !value);
          }}
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[0.72rem] font-medium text-ink transition-colors hover:border-wine-bright/40"
          aria-expanded={open}
          aria-controls="filtros-avancados"
        >
          <Filter className="size-3.5 text-rose" />
          Filtros
          {activeFilters > 0 ? (
            <span className="num flex size-5 items-center justify-center rounded-full bg-wine-bright text-[0.6rem] text-white">{activeFilters}</span>
          ) : null}
          <ChevronDown className={cn("size-3.5 text-mist transition-transform", open && "rotate-180")} />
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_PERIODS.map((period) => {
            const active = activePeriod?.label === period.label;
            return (
              <button
                key={period.label}
                type="button"
                onClick={() => {
                  setFilter("monthFrom", period.from);
                  setFilter("monthTo", period.to);
                }}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[0.66rem] transition-all",
                  active
                    ? "border-wine-bright/50 bg-wine/25 text-rose"
                    : "border-white/10 text-mist hover:border-white/20 hover:text-ink",
                )}
              >
                {period.label}
              </button>
            );
          })}
        </div>

        <span className="ml-auto hidden text-[0.65rem] text-mist/70 xl:block">
          <span className="num text-ink">{insights.visits.length}</span> dias ·{" "}
          <span className="num text-ink">{insights.trips.length}</span> períodos ·{" "}
          <span className="num text-ink">{insights.crms.length}</span> CRMs
        </span>

        {activeFilters > 0 ? (
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[0.68rem] text-mist transition-colors hover:text-rose"
          >
            <RotateCcw className="size-3" /> Limpar
          </button>
        ) : null}
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            id="filtros-avancados"
            className="overflow-hidden"
          >
            <div className="grid gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
              <FilterSelect
                label="Ano"
                value={filters.year}
                onChange={(value) => setFilter("year", value)}
                options={options.years.map((year) => ({ value: year, label: year }))}
                allLabel="Todos os anos"
              />
              <FilterSelect
                label="Técnico"
                value={filters.tech}
                onChange={(value) => setFilter("tech", value)}
                options={options.techs.map((tech) => ({ value: tech, label: tech }))}
              />
              <FilterSelect
                label="Cliente"
                value={filters.client}
                onChange={(value) => setFilter("client", value)}
                options={options.clients.map((client) => ({ value: client, label: client }))}
              />
              <FilterSelect
                label="Cidade"
                value={filters.city}
                onChange={(value) => setFilter("city", value)}
                options={options.cities.map((city) => ({ value: city, label: city }))}
              />
              <FilterSelect
                label="Número do CRM"
                value={filters.crm}
                onChange={(value) => setFilter("crm", value)}
                options={options.crms.map((crm) => ({ value: crm, label: `CRM ${crm}` }))}
                allLabel="Todos os CRMs"
              />
              <FilterSelect
                label="Tipo de cliente"
                value={filters.origin}
                onChange={(value) => setFilter("origin", value)}
                options={options.origins.filter((o) => o !== "Não informado").map((origin) => ({ value: origin, label: origin }))}
              />
              <FilterSelect
                label="Motivo da visita"
                value={filters.motive}
                onChange={(value) => setFilter("motive", value)}
                options={options.motives.map((motive) => ({ value: motive, label: motive }))}
              />
              <FilterSelect
                label="Produto reclamado"
                value={filters.product}
                onChange={(value) => setFilter("product", value)}
                options={options.products.map((product) => ({ value: product, label: product }))}
              />
              <FilterSelect
                label="Defeito relatado"
                value={filters.defect}
                onChange={(value) => setFilter("defect", value)}
                options={options.defects.map((defect) => ({ value: defect, label: defect }))}
              />
              <FilterSelect
                label="Situação do SLA"
                value={filters.sla}
                onChange={(value) => setFilter("sla", value)}
                options={[
                  { value: "dentro", label: "Dentro do prazo" },
                  { value: "fora", label: "Fora do prazo" },
                  { value: "pendente", label: "Em aberto" },
                  { value: "laboratorio", label: "Enviado ao laboratório" },
                ]}
                allLabel="Qualquer situação"
              />
              <label className="block">
                <span className="mb-1.5 block text-[0.58rem] tracking-[0.2em] text-mist/60 uppercase">Mês inicial</span>
                <Select value={String(filters.monthFrom)} onValueChange={(value) => setFilter("monthFrom", Math.min(Number(value), filters.monthTo))}>
                  <SelectTrigger aria-label="Mês inicial do período" className="h-9 w-full rounded-lg border-white/10 bg-white/[0.025] px-3 text-[0.78rem]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-[#0b1428] text-ink">
                    {MONTHS_SHORT.map((month, index) => (
                      <SelectItem key={month} value={String(index + 1)}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[0.58rem] tracking-[0.2em] text-mist/60 uppercase">Mês final</span>
                <Select value={String(filters.monthTo)} onValueChange={(value) => setFilter("monthTo", Math.max(Number(value), filters.monthFrom))}>
                  <SelectTrigger aria-label="Mês final do período" className="h-9 w-full rounded-lg border-white/10 bg-white/[0.025] px-3 text-[0.78rem]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-[#0b1428] text-ink">
                    {MONTHS_SHORT.map((month, index) => (
                      <SelectItem key={month} value={String(index + 1)}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {chips.length ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-1.5 overflow-hidden pt-3"
          >
            {chips.map((chip) => (
              <motion.button
                key={chip.key}
                layout
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remover filtro ${chip.label}`}
                className="group flex items-center gap-1.5 rounded-full border border-wine-bright/25 bg-wine/10 px-2.5 py-1 text-[0.64rem] text-rose/90 transition-colors hover:border-wine-bright/60 hover:text-white"
              >
                {chip.label}
                <span className="text-rose/50 group-hover:text-white">×</span>
              </motion.button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>


    </div>
  );
}
