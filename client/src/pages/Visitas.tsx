import { CalendarRange, ChevronDown, Compass, Footprints, MapPin, Route, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { ChartCard, KpiCard, SectionHeading } from "@/components/ui-kit/Cards";
import { Reveal } from "@/components/ui-kit/Reveal";
import { Donut } from "@/components/charts/Donut";
import { Heatmap } from "@/components/charts/Heatmap";
import { RankingBars } from "@/components/charts/RankingBars";
import { VisitsChart } from "@/components/charts/VisitsChart";
import { FilterBar } from "@/components/layout/FilterBar";
import { PageHeader } from "@/components/layout/PageHeader";
import { useDashboard } from "@/context/DashboardContext";
import { formatDate } from "@/lib/analytics";
import { focusDashboardElement } from "@/lib/focusDashboard";
import { cn } from "@/lib/utils";
import { playUiSound } from "@/lib/uiSound";
import { TeamContact } from "@/components/ui-kit/TeamContact";
import { ActivityMap } from "@/components/charts/ActivityMap";
import { useLocation } from "wouter";

export default function Visitas() {
  const { insights, dataset, filters, setFilter } = useDashboard();
  const [, setLocation] = useLocation();
  const [mapOpen, setMapOpen] = useState(true);
  const { visits, trips } = insights;
  const clients = new Set(visits.map((v) => v.client)).size;
  const cities = new Set(visits.map((v) => v.city)).size;
  const techs = new Set(visits.map((v) => v.tech)).size;
  const avgDays = trips.length ? visits.length / trips.length : 0;
  const topTrips = [...trips].sort((a, b) => b.days - a.days).slice(0, 10);
  const maxTechDays = Math.max(1, ...insights.daysByTech.map((t) => t.value));
  const focus = (id: string) => focusDashboardElement(id);
  const mapPoints = useMemo(() => {
    const byCity = new Map<string, { city: string; visits: number; clients: Set<string>; crms: number }>();
    for (const visit of visits) {
      const current = byCity.get(visit.city) ?? { city: visit.city, visits: 0, clients: new Set<string>(), crms: 0 };
      current.visits += 1;
      current.clients.add(visit.client);
      byCity.set(visit.city, current);
    }
    for (const crm of insights.crms) {
      const city = insights.clientMeta.get(crm.client)?.city ?? "Não informado";
      const current = byCity.get(city) ?? { city, visits: 0, clients: new Set<string>(), crms: 0 };
      current.crms += 1;
      byCity.set(city, current);
    }
    return [...byCity.values()].map((point) => ({ ...point, clients: point.clients.size }));
  }, [insights.clientMeta, insights.crms, visits]);

  return (
    <div className="container">
      <PageHeader
        eyebrow="Visitas técnicas"
        title={
          <>
            Presença em <span className="italic text-rose">campo</span>
          </>
        }
        description="Agenda histórica, com exclusão de acompanhantes, registros NV e compromissos pessoais. Um período reúne dias consecutivos no mesmo cliente; os dias contam cada atendimento."
        actions={
          <span className="num rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-[0.66rem] text-mist">
            {visits.length} dias · {trips.length} períodos
          </span>
        }
      />

      <FilterBar />

      <section className="pt-10">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <KpiCard label="Períodos de visita" value={trips.length} icon={Route} hint="viagens técnicas" spark={insights.monthly.trips} onClick={() => focus("grafico-visitas")} />
          <KpiCard label="Dias em campo" value={visits.length} icon={Footprints} accent="steel" hint="atendimentos diários" spark={insights.monthly.days} delay={0.05} onClick={() => focus("grafico-visitas")} />
          <KpiCard label="Dias por período" value={avgDays} decimals={1} icon={CalendarRange} accent="rose" hint="permanência média" delay={0.1} onClick={() => focus("grafico-visitas")} />
          <KpiCard label="Clientes atendidos" value={clients} icon={Users} hint={`${techs} técnicos em campo`} delay={0.15} onClick={() => focus("grafico-clientes")} />
          <KpiCard label="Cidades" value={cities} icon={MapPin} accent="steel" hint="cobertura geográfica" delay={0.2} onClick={() => focus("mapa-visitas")} />
        </div>
      </section>

      <section id="mapa-visitas" className="scroll-mt-28 pt-16">
        <Reveal>
          <ChartCard
            title="Mapa de cobertura e intensidade"
            subtitle="Calor por cidade com visitas, clientes atendidos e CRMs no recorte atual. Indaiatuba marca a origem da Advance."
            actions={<button type="button" onClick={() => setMapOpen((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[0.62rem] text-mist hover:text-ink" aria-expanded={mapOpen}>{mapOpen ? "Recolher" : "Expandir"}<ChevronDown className={cn("size-3 transition-transform", !mapOpen && "-rotate-90")} /></button>}
            footer="Passe o mouse nos pontos para abrir as estatísticas. Clique em uma cidade para aplicar o filtro e aproximar o mapa."
          >
            {mapOpen ? <ActivityMap points={mapPoints} selectedCity={filters.city} onSelectCity={(city) => setFilter("city", city)} /> : <div className="flex h-16 items-center justify-center text-[0.7rem] text-mist">Mapa recolhido. Expanda para visualizar a cobertura.</div>}
          </ChartCard>
        </Reveal>
      </section>

      <section id="grafico-visitas" className="scroll-mt-28 pt-4">
        <Reveal>
          <ChartCard
            className="scroll-mt-28"
            title="Visitas por mês"
            subtitle="Barras: períodos de viagem. Linha: dias efetivos de atendimento."
            footer="Períodos contínuos incluem finais de semana entre os dias de viagem."
          >
            <VisitsChart
              monthly={insights.monthly}
              height={330}
              selectedMonth={filters.monthFrom === filters.monthTo ? filters.monthFrom : null}
              onSelectMonth={(month) => {
                playUiSound("filter");
                const active = filters.monthFrom === month && filters.monthTo === month;
                setFilter("monthFrom", active ? 1 : month);
                setFilter("monthTo", active ? 12 : month);
              }}
            />
          </ChartCard>
        </Reveal>
      </section>

      <section id="grafico-cidades" className="scroll-mt-28 pt-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <ChartCard
              className="scroll-mt-28"
              title="Mapa de calor do ano"
              subtitle="Intensidade de atendimentos por dia no período selecionado."
              footer={`Máximo de ${insights.heatmap.max} atendimentos em um único dia.`}
            >
              <Heatmap
                cells={insights.heatmap.cells}
                max={insights.heatmap.max}
                onSelectMonth={(month) => {
                  playUiSound("filter");
                  const active = filters.monthFrom === month && filters.monthTo === month;
                  setFilter("monthFrom", active ? 1 : month);
                  setFilter("monthTo", active ? 12 : month);
                }}
              />
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06}>
            <ChartCard title="Motivo da visita" subtitle="Classificação registrada na agenda técnica.">
              <Donut
                data={insights.byMotive}
                unit="dias"
                centerLabel="Dias"
                height={190}
                limit={5}
                selected={filters.motive === "all" ? undefined : filters.motive}
                onSelect={(name) => setFilter("motive", filters.motive === name ? "all" : name)}
              />
            </ChartCard>
          </Reveal>
        </div>
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="Cobertura"
          title="Quem está em campo"
          description="Distribuição de períodos e dias por técnico, com a média de permanência em cada visita."
        />
        <Reveal>
          <div className="panel grain overflow-hidden">
            <div className="grid grid-cols-12 gap-4 border-b border-white/5 px-5 py-3 text-[0.58rem] tracking-[0.18em] text-mist/80 uppercase">
              <span className="col-span-4">Técnico</span>
              <span className="col-span-3 text-right">Períodos</span>
              <span className="col-span-3 text-right">Dias</span>
              <span className="col-span-2 text-right">Dias/período</span>
            </div>
            {insights.techs
              .filter((tech) => tech.visits > 0)
              .sort((a, b) => b.visits - a.visits)
              .map((tech) => (
                <div key={tech.name} className="group relative grid grid-cols-12 items-center gap-4 border-b border-white/5 px-5 py-4 last:border-0">
                  <div className="col-span-4 flex items-center gap-3">
                    <span className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-wine/15 text-[0.6rem] font-semibold text-rose">
                      {tech.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[0.82rem] font-medium text-ink">
                        <TeamContact name={tech.name} onVisits={() => setFilter("tech", filters.tech === tech.name ? "all" : tech.name)} onCrms={() => { setFilter("tech", tech.name); setLocation("/reclamacoes"); }} />
                      </p>
                      <p className="text-[0.62rem] text-mist">{tech.clients} clientes</p>
                    </div>
                  </div>
                  <div className="col-span-3 text-right">
                    <span className="num text-sm font-semibold text-ink">{tech.visits}</span>
                  </div>
                  <div className="col-span-3 text-right">
                    <div className="ml-auto flex w-full max-w-[150px] items-center justify-end gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-wine to-rose transition-all duration-700"
                          style={{ width: `${(tech.days / maxTechDays) * 100}%` }}
                        />
                      </div>
                      <span className="num w-7 text-sm font-semibold text-ink">{tech.days}</span>
                    </div>
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="num text-sm text-mist">{tech.visits ? (tech.days / tech.visits).toFixed(1) : "0,0"}</span>
                  </div>
                </div>
              ))}
          </div>
        </Reveal>
      </section>

      <section id="grafico-clientes" className="scroll-mt-28 pt-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <ChartCard title="Clientes por dias visitados" subtitle="Ranking por dias de atendimento no recorte atual." footer="Clique em um cliente para aplicar o filtro.">
              <RankingBars
                items={insights.topClientDays}
                limit={10}
                unit="dias"
                color="rose"
                onSelect={(name) => setFilter("client", filters.client === name ? "all" : name)}
                selected={filters.client}
              />
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06}>
            <ChartCard title="Clientes por períodos" subtitle="Quantidade de períodos de atendimento.">
              <RankingBars
                items={insights.topClients}
                limit={8}
                unit="períodos"
                onSelect={(name) => setFilter("client", filters.client === name ? "all" : name)}
                selected={filters.client}
              />
            </ChartCard>
          </Reveal>
          <Reveal className="lg:col-span-3" delay={0.12}>
            <ChartCard title="Cidades mais atendidas" subtitle="Dias de atendimento por município.">
              <RankingBars
                items={insights.topCities}
                limit={10}
                unit="dias"
                color="steel"
                onSelect={(name) => setFilter("city", filters.city === name ? "all" : name)}
                selected={filters.city}
              />
            </ChartCard>
          </Reveal>
        </div>
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="Viagens"
          title="Maiores permanências"
          description="Períodos com maior número de dias consecutivos — leitura de esforço logístico e profundidade de atendimento."
        />
        <Reveal>
          <div className="panel grain overflow-hidden">
            <div className="hidden grid-cols-12 gap-4 border-b border-white/5 px-5 py-3 text-[0.58rem] tracking-[0.18em] text-mist/80 uppercase md:grid">
              <span className="col-span-3">Cliente</span>
              <span className="col-span-2">Técnico</span>
              <span className="col-span-3">Cidade</span>
              <span className="col-span-2">Período</span>
              <span className="col-span-1 text-right">Dias</span>
              <span className="col-span-1 text-right">Motivo</span>
            </div>
            {topTrips.map((trip) => (
              <div
                key={trip.id}
                className={cn(
                  "grid grid-cols-2 gap-3 border-b border-white/5 px-5 py-4 transition-colors last:border-0 hover:bg-white/[0.02] md:grid-cols-12 md:items-center md:gap-4",
                  trip.days >= 5 && "bg-wine/[0.045]",
                )}
                >
                  <div className="col-span-1 md:col-span-3">
                  <button type="button" onClick={() => setFilter("client", filters.client === trip.client ? "all" : trip.client)} className="text-left text-[0.82rem] font-medium text-ink transition-colors hover:text-rose">{trip.client}</button>
                  <p className="text-[0.62rem] text-mist md:hidden">{trip.city}</p>
                </div>
                <div className="col-span-1 text-right md:col-span-2 md:text-left">
                  <p className="text-[0.72rem] text-mist"><TeamContact name={trip.tech} onVisits={() => setFilter("tech", trip.tech)} onCrms={() => { setFilter("tech", trip.tech); setLocation("/reclamacoes"); }} /></p>
                </div>
                <div className="col-span-1 md:col-span-3">
                  <button type="button" onClick={() => setFilter("city", filters.city === trip.city ? "all" : trip.city)} className="hidden text-left text-[0.72rem] text-mist transition-colors hover:text-rose md:block">{trip.city}</button>
                </div>
                <div className="col-span-1 text-right md:col-span-2 md:text-left">
                  <p className="num text-[0.7rem] text-mist">
                    {formatDate(trip.start)} → {formatDate(trip.end)}
                  </p>
                </div>
                <div className="col-span-1 text-left md:col-span-1 md:text-right">
                  <span className="num inline-flex min-w-7 justify-center rounded-full bg-wine/20 px-2 py-0.5 text-[0.7rem] font-semibold text-rose">
                    {trip.days}
                  </span>
                </div>
                <div className="col-span-1 text-right md:col-span-1">
                  <p className="truncate text-[0.66rem] text-mist" title={trip.motive}>
                    {trip.motive}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="pt-16">
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal>
            <ChartCard title="Origem das visitas" subtitle="Indústria, revenda e representante.">
              <Donut data={insights.byOrigin} unit="dias" centerLabel="Dias" height={200} />
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="panel grain flex h-full flex-col justify-center gap-4 p-6">
              <p className="eyebrow text-[0.58rem]">Leitura do período</p>
              <p className="font-display text-2xl leading-snug text-ink">
                {visits.length ? `${((visits.length / Math.max(1, dataset.visits.length)) * 100).toFixed(0)}% da agenda anual` : "Sem visitas no filtro"}
                {visits.length ? " está representada neste recorte." : "."}
              </p>
              <p className="text-sm leading-relaxed text-mist">
                A base histórica reúne {dataset.visits.length} dias de atendimento em {new Set(dataset.visits.map((v) => v.client)).size}{" "}
                clientes. Acompanhantes e compromissos pessoais são excluídos na origem, antes de qualquer cálculo.
              </p>
              <div className="flex items-center gap-2 text-[0.66rem] text-mist/70">
                <Compass className="size-3.5 text-rose" />
                Filtros aplicados a todas as seções desta página
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
