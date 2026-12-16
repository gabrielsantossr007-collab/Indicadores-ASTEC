import { ArrowUpRight, Building2, CalendarDays, FlaskConical, MapPin, MessageSquareWarning, Route, Timer } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { FilterBar } from "@/components/layout/FilterBar";
import { Hero } from "@/components/layout/Hero";
import { ChartCard, KpiCard, SectionHeading } from "@/components/ui-kit/Cards";
import { Reveal } from "@/components/ui-kit/Reveal";
import { Donut } from "@/components/charts/Donut";
import { Gauge } from "@/components/charts/Gauge";
import { RankingBars } from "@/components/charts/RankingBars";
import { VisitsChart } from "@/components/charts/VisitsChart";
import { useDashboard } from "@/context/DashboardContext";
import { formatDate } from "@/lib/analytics";
import { focusDashboardElement } from "@/lib/focusDashboard";
import { playUiSound } from "@/lib/uiSound";

export default function Home() {
  const { insights, filters, setFilter, slaDays, source } = useDashboard();
  const [highlightSeries, setHighlightSeries] = useState<"periodos" | "dias" | null>(null);
  const { trips, visits, crms, sla, ett } = insights;
  const clients = new Set(visits.map((v) => v.client)).size;
  const cities = new Set(visits.map((v) => v.city)).size;
  const techs = new Set(visits.map((v) => v.tech)).size;
  const avgDays = trips.length ? visits.length / trips.length : 0;
  const topClient = insights.topClientDays[0];
  const topCity = insights.topCities[0];
  const topProduct = insights.products[0];
  const topDefect = insights.defects[0];

  const focusVisitsChart = (series: "periodos" | "dias") => {
    setHighlightSeries(series);
    focusDashboardElement("grafico-visitas");
    window.setTimeout(() => setHighlightSeries(null), 2400);
  };

  return (
    <>
      <Hero />

      <div id="painel" className="container scroll-mt-24 pb-6">
        <FilterBar />

        <section className="pt-14">
          <SectionHeading
            eyebrow="Painel executivo"
            title="Indicadores consolidados"
            description="Dados históricos recalculados conforme os filtros aplicados. As visitas consideram períodos contínuos no mesmo cliente; os dias em campo contam cada dia de atendimento."
            actions={
              <span className="num rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-[0.66rem] text-mist">
                Atualizado em {formatDate(source.updatedAt.slice(0, 10))}
              </span>
            }
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard
              label="Períodos de visita"
              value={trips.length}
              icon={Route}
              accent="wine"
              hint={`Média de ${avgDays.toFixed(1)} dias por período`}
              spark={insights.monthly.trips}
              delay={0}
              onClick={() => focusVisitsChart("periodos")}
            />
            <KpiCard
              label="Dias em campo"
              value={visits.length}
              icon={CalendarDays}
              accent="steel"
              hint={`Em ${cities} cidades atendidas`}
              spark={insights.monthly.days}
              delay={0.05}
              onClick={() => focusVisitsChart("dias")}
            />
            <KpiCard
              label="Clientes atendidos"
              value={clients}
              icon={Building2}
              accent="rose"
              hint={`${techs} técnicos em atividade`}
              delay={0.1}
              onClick={() => focusDashboardElement("grafico-clientes")}
            />
            <KpiCard
              label="Reclamações registradas"
              value={crms.length}
              icon={MessageSquareWarning}
              accent="wine"
              hint={`${crms.filter((c) => c.type === "LOJA").length} lojas · ${crms.filter((c) => c.type === "INDÚSTRIA").length} indústrias`}
              delay={0.15}
              onClick={() => focusDashboardElement("grafico-reclamacoes")}
            />
            <KpiCard
              label="SLA da assistência"
              value={sla.rate ?? 0}
              display={sla.rate === null ? "—" : undefined}
              decimals={1}
              suffix={sla.rate === null ? undefined : "%"}
              icon={Timer}
              accent="steel"
              hint={sla.rate === null ? "Sem CRMs fechados no recorte" : `${sla.within} dentro · ${sla.out} fora · ${sla.pending} em aberto`}
              delay={0.2}
              onClick={() => focusDashboardElement("grafico-sla")}
            />
            <KpiCard
              label="ETT · laboratório"
              value={ett.rate ?? 0}
              display={ett.rate === null ? "—" : undefined}
              decimals={1}
              suffix={ett.rate === null ? undefined : "%"}
              icon={FlaskConical}
              accent="rose"
              hint={ett.rate === null ? "Sem envios ao laboratório" : `${ett.total} envios · ${ett.proceed} procedentes`}
              delay={0.25}
              onClick={() => focusDashboardElement("grafico-sla")}
            />
          </div>
        </section>

        <section className="pt-16">
          <div className="grid gap-4 lg:grid-cols-3">
            <Reveal className="lg:col-span-2">
              <ChartCard
                title="Visitas por mês"
                subtitle="Períodos de viagem comparados aos dias efetivos de atendimento, mês a mês."
                footer="Período = dias consecutivos no mesmo cliente. Dias = cada dia de agenda."
                className="scroll-mt-28"
              >
                <div id="grafico-visitas">
                <VisitsChart
                  monthly={insights.monthly}
                  height={318}
                  highlightSeries={highlightSeries}
                  selectedMonth={filters.monthFrom === filters.monthTo ? filters.monthFrom : null}
                  onSelectMonth={(month) => {
                    playUiSound("filter");
                    const active = filters.monthFrom === month && filters.monthTo === month;
                    setFilter("monthFrom", active ? 1 : month);
                    setFilter("monthTo", active ? 12 : month);
                  }}
                />
                </div>
              </ChartCard>
            </Reveal>
            <Reveal delay={0.08}>
              <ChartCard title="Tipo de cliente" subtitle="Distribuição das visitas por tipo de cliente.">
                <Donut
                  data={insights.byOrigin}
                  unit="visitas"
                  centerLabel="Visitas"
                  height={200}
                  selected={filters.origin === "all" ? undefined : filters.origin}
                  onSelect={(name) => setFilter("origin", filters.origin === name ? "all" : name)}
                />
                <div className="mt-5 space-y-2 border-t border-white/5 pt-4 text-[0.7rem] text-mist">
                  <p className="flex items-center justify-between">
                    <span>Motivo mais frequente</span>
                    <span className="font-medium text-ink">{insights.byMotive[0]?.name ?? "—"}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span>Participação</span>
                    <span className="num font-medium text-ink">
                      {insights.byMotive[0] ? ((insights.byMotive[0].value / Math.max(1, visits.length)) * 100).toFixed(1) : "0"}%
                    </span>
                  </p>
                </div>
              </ChartCard>
            </Reveal>
          </div>
        </section>

        <section className="pt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Reveal>
              <ChartCard
                title="Clientes por dias visitados"
                subtitle="Ranking por dias de atendimento."
                footer="Clique em um cliente para filtrar todo o painel."
                className="scroll-mt-28"
              >
                <RankingBars
                  items={insights.topClientDays}
                  limit={7}
                  unit="dias"
                  onSelect={(name) => setFilter("client", filters.client === name ? "all" : name)}
                  selected={filters.client}
                />
              </ChartCard>
            </Reveal>
            <Reveal delay={0.06}>
              <ChartCard title="Cidades mais atendidas" subtitle="Concentração geográfica das visitas.">
                <RankingBars
                  items={insights.topCities}
                  limit={7}
                  unit="dias"
                  color="steel"
                  onSelect={(name) => setFilter("city", filters.city === name ? "all" : name)}
                  selected={filters.city}
                />
              </ChartCard>
            </Reveal>
            <Reveal delay={0.12}>
              <ChartCard
                title="SLA & ETT"
                subtitle="Aderência ao prazo e efetividade técnica."
                footer={`SLA calculado sobre CRMs de assistência (prazo de ${slaDays} dias), excluindo os enviados ao laboratório.`}
                className="scroll-mt-28"
              >
                <div id="grafico-sla" className="flex items-center justify-center gap-4">
                  <Gauge value={sla.rate ?? 0} display={sla.rate === null ? "—" : undefined} size={150} label="SLA" tone="wine" />
                  <Gauge value={ett.rate ?? 0} display={ett.rate === null ? "—" : undefined} size={150} label="ETT" tone="steel" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/5 pt-4 text-center text-[0.66rem] text-mist">
                  <div>
                    <p className="num text-lg font-semibold text-ink">{sla.total}</p>
                    <p>CRMs de assistência</p>
                  </div>
                  <div>
                    <p className="num text-lg font-semibold text-ink">{ett.notProceed}</p>
                    <p>falhas de assistência</p>
                  </div>
                </div>
              </ChartCard>
            </Reveal>
          </div>
        </section>

        <section className="pt-16">
          <Reveal>
            <div className="panel grain relative overflow-hidden p-6 md:p-8">
              <div className="pointer-events-none absolute -top-24 right-10 h-56 w-56 rounded-full bg-wine/20 blur-3xl" />
              <div className="relative z-10 grid gap-6 md:grid-cols-4">
                {[
                  { label: "Cliente com mais dias visitados", value: topClient?.name ?? "—", detail: `${topClient?.value ?? 0} dias em campo`, filter: "client" as const },
                  { label: "Cidade mais atendida", value: topCity?.name ?? "—", detail: `${topCity?.value ?? 0} dias em campo`, filter: "city" as const },
                  { label: "Produto mais reclamado", value: topProduct?.name ?? "—", detail: `${topProduct?.value ?? 0} reclamações`, filter: "product" as const },
                  { label: "Defeito mais relatado", value: topDefect?.name ?? "—", detail: `${topDefect?.value ?? 0} ocorrências`, filter: "defect" as const },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="eyebrow text-[0.55rem]">{item.label}</p>
                    <button type="button" onClick={() => item.value !== "—" && setFilter(item.filter, filters[item.filter] === item.value ? "all" : item.value)} className="mt-2 text-left font-display text-2xl leading-tight text-ink transition-colors hover:text-rose focus:outline-none focus-visible:text-rose">{item.value}</button>
                    <p className="mt-1 text-[0.68rem] text-mist">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        <section className="pt-16">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                href: "/visitas",
                title: "Visitas técnicas",
                text: "Períodos, dias, heatmap anual, motivos e cobertura por técnico e região.",
                icon: MapPin,
              },
              {
                href: "/reclamacoes",
                title: "Reclamações",
                text: "Produtos, defeitos e a matriz de cruzamento entre lojas e indústrias.",
                icon: MessageSquareWarning,
              },
              {
                href: "/desempenho",
                title: "SLA & ETT",
                text: "Prazos da assistência, envios ao laboratório e falhas técnicas.",
                icon: Timer,
              },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="panel panel-hover grain group relative overflow-hidden p-6">
                <item.icon className="size-5 text-rose" strokeWidth={1.6} />
                <h3 className="mt-5 text-2xl text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{item.text}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[0.7rem] font-medium text-rose">
                  Abrir painel <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
