import { AlertTriangle, Building, ChevronDown, Factory, FlaskConical, MessageSquareWarning, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { ChartCard, KpiCard, SectionHeading } from "@/components/ui-kit/Cards";
import { Reveal } from "@/components/ui-kit/Reveal";
import { Donut } from "@/components/charts/Donut";
import { Matrix } from "@/components/charts/Matrix";
import { RankingBars } from "@/components/charts/RankingBars";
import { FilterBar } from "@/components/layout/FilterBar";
import { PageHeader } from "@/components/layout/PageHeader";
import { useDashboard, getSlaStatus } from "@/context/DashboardContext";
import { countBy, formatDate } from "@/lib/analytics";
import { focusDashboardElement } from "@/lib/focusDashboard";
import { cn } from "@/lib/utils";
import { TeamContact } from "@/components/ui-kit/TeamContact";
import { FilterableValue } from "@/components/ui-kit/FilterableValue";
import { ActivityMap } from "@/components/charts/ActivityMap";
import { useLocation } from "wouter";
import { totvsCrmUrl } from "@/lib/totvs";

const statusStyle = {
  dentro: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  fora: "border-wine-bright/40 bg-wine/20 text-rose",
  pendente: "border-amber-300/25 bg-amber-300/10 text-amber-200",
  laboratorio: "border-steel/30 bg-steel/10 text-steel",
};

const statusLabel = {
  dentro: "No prazo",
  fora: "Fora do prazo",
  pendente: "Em aberto",
  laboratorio: "Laboratório",
};

export default function Reclamacoes() {
  const { insights, filters, setFilter, slaDays } = useDashboard();
  const [, setLocation] = useLocation();
  const [mapOpen, setMapOpen] = useState(true);
  const { crms } = insights;
  const lojas = crms.filter((c) => c.type === "LOJA");
  const industrias = crms.filter((c) => c.type === "INDÚSTRIA");
  const crmTechs = insights.techs.filter((tech) => tech.crms > 0).sort((a, b) => b.crms - a.crms);
  const recent = [...crms]
    .sort((a, b) => (b.opened ?? "").localeCompare(a.opened ?? ""))
    .slice(0, 12);
  const focus = (id: string) => focusDashboardElement(id);
  const mapPoints = useMemo(() => {
    const byCity = new Map<string, { city: string; visits: number; clients: Set<string>; crms: number }>();
    for (const visit of insights.visits) {
      const current = byCity.get(visit.city) ?? { city: visit.city, visits: 0, clients: new Set<string>(), crms: 0 };
      current.visits += 1;
      current.clients.add(visit.client);
      byCity.set(visit.city, current);
    }
    for (const crm of crms) {
      const city = insights.clientMeta.get(crm.client)?.city ?? "Não informado";
      const current = byCity.get(city) ?? { city, visits: 0, clients: new Set<string>(), crms: 0 };
      current.crms += 1;
      byCity.set(city, current);
    }
    return [...byCity.values()].map((point) => ({ ...point, clients: point.clients.size }));
  }, [crms, insights.clientMeta, insights.visits]);

  return (
    <div className="container">
      <PageHeader
        eyebrow="Reclamações · CRM"
        title={
          <>
            Voz do <span className="italic text-rose">cliente</span>
          </>
        }
        description="Todos os CRMs disponíveis, segmentados por tipo de cliente, produto e defeito. Clique em uma célula da matriz para cruzar produto e defeito em todo o painel."
        actions={
          <span className="num rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-[0.66rem] text-mist">
            {crms.length} reclamações no recorte
          </span>
        }
      />

      <FilterBar />

      <section className="pt-10">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <KpiCard label="Total de reclamações" value={crms.length} icon={MessageSquareWarning} hint="CRMs registrados" onClick={() => focus("grafico-reclamacoes")} />
          <KpiCard label="Lojas" value={lojas.length} icon={Store} accent="rose" hint={`${((lojas.length / Math.max(1, crms.length)) * 100).toFixed(0)}% do total`} delay={0.05} onClick={() => focus("grafico-segmentos")} />
          <KpiCard label="Indústrias" value={industrias.length} icon={Factory} accent="steel" hint={`${((industrias.length / Math.max(1, crms.length)) * 100).toFixed(0)}% do total`} delay={0.1} onClick={() => focus("grafico-segmentos")} />
          <KpiCard label="Enviados ao laboratório" value={insights.ett.total} icon={FlaskConical} hint="análise laboratorial" delay={0.15} onClick={() => focus("grafico-recentes")} />
          <KpiCard label="Não procedentes" value={insights.ett.notProceed} icon={AlertTriangle} accent="rose" hint="falhas atribuídas à assistência" delay={0.2} onClick={() => focus("grafico-recentes")} />
        </div>
      </section>

      <section id="mapa-reclamacoes" className="scroll-mt-28 pt-16">
        <Reveal>
          <ChartCard
            title="Mapa de reclamações e cobertura"
            subtitle="Intensidade por cidade com visitas, clientes e CRMs no recorte atual. Indaiatuba marca a origem da Advance."
            actions={<button type="button" onClick={() => setMapOpen((open) => !open)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[0.62rem] text-mist hover:text-ink" aria-expanded={mapOpen}>{mapOpen ? "Recolher" : "Expandir"}<ChevronDown className={cn("size-3 transition-transform", !mapOpen && "-rotate-90")} /></button>}
            footer="Passe o mouse nos pontos para consultar os dados. Clique em uma cidade para filtrar os CRMs e aproximar o mapa."
          >
            {mapOpen ? <ActivityMap points={mapPoints} selectedCity={filters.city} onSelectCity={(city) => setFilter("city", city)} /> : <div className="flex h-16 items-center justify-center text-[0.7rem] text-mist">Mapa recolhido. Expanda para visualizar a cobertura.</div>}
          </ChartCard>
        </Reveal>
      </section>

      <section id="grafico-reclamacoes" className="scroll-mt-28 pt-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal>
            <ChartCard title="Produtos mais reclamados" subtitle="Ranking de produtos por número de CRMs.">
              <RankingBars
                items={insights.products}
                limit={10}
                unit="CRMs"
                onSelect={(name) => setFilter("product", filters.product === name ? "all" : name)}
                selected={filters.product}
              />
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06}>
            <ChartCard title="Defeitos mais relatados" subtitle="Ocorrências agrupadas por descrição do defeito.">
              <RankingBars
                items={insights.defects}
                limit={10}
                unit="CRMs"
                color="steel"
                onSelect={(name) => setFilter("defect", filters.defect === name ? "all" : name)}
                selected={filters.defect}
              />
            </ChartCard>
          </Reveal>
        </div>
      </section>

      <section className="pt-4">
        <Reveal>
          <ChartCard
            title="Produto × defeito"
            subtitle="Concentração de reclamações no cruzamento entre produto e defeito. Células mais intensas indicam reincidência."
            footer="Clique em uma célula para aplicar o filtro de produto e defeito simultaneamente."
          >
            <Matrix
              rows={insights.matrix.rows}
              cols={insights.matrix.cols}
              matrix={insights.matrix.matrix}
              max={insights.matrix.max}
              activeRow={filters.product}
              activeCol={filters.defect}
              onCell={(row, col) => {
                setFilter("product", row);
                setFilter("defect", col);
              }}
            />
          </ChartCard>
        </Reveal>
      </section>

      <section id="grafico-segmentos" className="scroll-mt-28 pt-16">
        <SectionHeading
          eyebrow="Segmentos"
          title="Loja e indústria, lentes distintas"
          description="O mesmo produto pode concentrar reclamações em canais diferentes. A leitura separada orienta ações comerciais e técnicas."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal>
            <ChartCard title="Top produtos · lojas" subtitle={`${lojas.length} reclamações de revendas.`}>
              <RankingBars
                items={countBy(lojas, (c) => c.product)}
                limit={8}
                unit="CRMs"
                onSelect={(name) => setFilter("product", filters.product === name ? "all" : name)}
                selected={filters.product}
              />
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06}>
            <ChartCard title="Top produtos · indústrias" subtitle={`${industrias.length} reclamações industriais.`}>
              <RankingBars
                items={countBy(industrias, (c) => c.product)}
                limit={8}
                unit="CRMs"
                color="steel"
                onSelect={(name) => setFilter("product", filters.product === name ? "all" : name)}
                selected={filters.product}
              />
            </ChartCard>
          </Reveal>
          <Reveal delay={0.12}>
            <ChartCard title="Mix de reclamações" subtitle="Participação por tipo de cliente.">
              <Donut
                data={insights.byType}
                unit="CRMs"
                centerLabel="CRMs"
                height={190}
                selected={filters.origin === "all" ? undefined : filters.origin === "Revenda" ? "LOJA" : filters.origin === "Indústria" ? "INDÚSTRIA" : undefined}
                onSelect={(name) => {
                  const origin = name === "LOJA" ? "Revenda" : name === "INDÚSTRIA" ? "Indústria" : "all";
                  setFilter("origin", filters.origin === origin ? "all" : origin);
                }}
              />
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/5 pt-4 text-center text-[0.66rem] text-mist">
                <div>
                  <p className="num text-lg font-semibold text-ink">{lojas.length}</p>
                  <p className="flex items-center justify-center gap-1">
                    <Store className="size-3" /> lojas
                  </p>
                </div>
                <div>
                  <p className="num text-lg font-semibold text-ink">{industrias.length}</p>
                  <p className="flex items-center justify-center gap-1">
                    <Factory className="size-3" /> indústrias
                  </p>
                </div>
              </div>
            </ChartCard>
          </Reveal>
        </div>
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="Cobertura de CRMs"
          title="Quem está tratando as reclamações"
          description="Distribuição de CRMs por técnico, separando lojas, indústrias, análises laboratoriais e aderência ao SLA. Clique no nome para filtrar todo o painel."
        />
        <Reveal>
          <div className="panel grain overflow-visible">
            <div className="hidden grid-cols-12 gap-4 border-b border-white/5 px-5 py-3 text-[0.58rem] tracking-[0.18em] text-mist/80 uppercase md:grid">
              <span className="col-span-4">Técnico</span>
              <span className="col-span-2 text-right">CRMs</span>
              <span className="col-span-2 text-right">Lojas</span>
              <span className="col-span-2 text-right">Indústrias</span>
              <span className="col-span-2 text-right">Laboratório</span>
            </div>
            {crmTechs.map((tech) => {
              const techCrms = crms.filter((crm) => crm.tech === tech.name);
              const lojasTech = techCrms.filter((crm) => crm.type === "LOJA").length;
              const industriasTech = techCrms.filter((crm) => crm.type === "INDÚSTRIA").length;
              return (
                <div key={tech.name} className={cn("grid grid-cols-2 items-center gap-3 border-b border-white/5 px-5 py-4 last:border-0 transition-colors md:grid-cols-12 md:gap-4", filters.tech === tech.name && "bg-wine/10 shadow-[inset_3px_0_0_#e0637a,0_0_28px_rgba(224,99,122,0.16)]")}>
                  <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-wine/15 text-[0.6rem] font-semibold text-rose">{tech.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
                    <div className="min-w-0">
                      <p className="truncate text-[0.82rem] font-medium text-ink"><TeamContact name={tech.name} onVisits={() => { setFilter("tech", tech.name); setLocation("/visitas"); }} onCrms={() => setFilter("tech", filters.tech === tech.name ? "all" : tech.name)} /></p>
                      <p className="text-[0.62rem] text-mist">{tech.slaTotal} CRMs de assistência · {tech.lab} laboratório</p>
                    </div>
                  </div>
                  <span className="col-span-1 text-right num text-sm font-semibold text-ink md:col-span-2">{tech.crms}</span>
                  <span className="col-span-1 text-right num text-sm text-mist md:col-span-2">{lojasTech}</span>
                  <span className="col-span-1 text-right num text-sm text-mist md:col-span-2">{industriasTech}</span>
                  <span className="col-span-1 text-right num text-sm text-steel md:col-span-2">{tech.lab}</span>
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      <section className="pt-4">
        <Reveal>
          <ChartCard title="Clientes que mais reclamam" subtitle="Ranking por volume de CRMs no período.">
            <RankingBars
              items={insights.clientsComplaints}
              limit={10}
              unit="CRMs"
              onSelect={(name) => setFilter("client", filters.client === name ? "all" : name)}
              selected={filters.client}
            />
          </ChartCard>
        </Reveal>
      </section>

      <section id="grafico-recentes" className="scroll-mt-28 pt-16">
        <SectionHeading
          eyebrow="Rastreabilidade"
          title="CRMs mais recentes"
          description="Amostra dos últimos registros do recorte, com a situação de prazo de cada atendimento."
        />
        <Reveal>
          <div className="panel grain overflow-hidden">
            <div className="hidden grid-cols-12 gap-3 border-b border-white/5 px-5 py-3 text-[0.56rem] tracking-[0.16em] text-mist/80 uppercase lg:grid">
              <span className="col-span-1">CRM</span>
              <span className="col-span-2">Abertura</span>
              <span className="col-span-3">Cliente</span>
              <span className="col-span-3">Produto / defeito</span>
              <span className="col-span-2">Técnico</span>
              <span className="col-span-1 text-right">Prazo</span>
            </div>
            {recent.map((crm) => {
              const status = getSlaStatus(crm, slaDays);
              return (
                <div key={crm.crm ?? crm.opened} className="grid grid-cols-2 gap-3 border-b border-white/5 px-5 py-3.5 last:border-0 hover:bg-white/[0.02] lg:grid-cols-12 lg:items-center">
                  <div className="col-span-1">
                    {crm.crm ? (
                      <a
                        href={totvsCrmUrl(crm.crm)}
                        target="_blank"
                        rel="noreferrer"
                        className="num text-[0.72rem] text-ink underline decoration-white/20 underline-offset-4 transition-colors hover:text-rose hover:decoration-rose"
                        title="Abrir CRM no TOTVS"
                      >
                        #{crm.crm}
                      </a>
                    ) : <span className="num text-[0.72rem] text-ink">—</span>}
                    <p className="mt-0.5 flex items-center gap-1 text-[0.6rem] text-mist lg:hidden">
                      {crm.type === "LOJA" ? <Store className="size-2.5" /> : <Factory className="size-2.5" />}
                      {crm.type === "LOJA" ? "Loja" : "Indústria"}
                    </p>
                  </div>
                  <div className="col-span-1 text-right lg:col-span-2 lg:text-left">
                    <p className="num text-[0.68rem] text-mist">{crm.opened ? formatDate(crm.opened) : "—"}</p>
                  </div>
                  <div className="col-span-1 min-w-0 lg:col-span-3">
                    <p className="truncate text-[0.75rem] text-ink"><FilterableValue value={crm.client} onFilter={() => setFilter("client", crm.client)} onClear={() => setFilter("client", "all")} /></p>
                    <p className="hidden text-[0.6rem] text-mist lg:block">{crm.type === "LOJA" ? "Loja" : crm.type === "INDÚSTRIA" ? "Indústria" : "—"}</p>
                  </div>
                  <div className="col-span-1 min-w-0 lg:col-span-3">
                    <p className="truncate text-[0.72rem] text-ink/85"><FilterableValue value={crm.product} onFilter={() => setFilter("product", crm.product)} onClear={() => setFilter("product", "all")} /></p>
                    <p className="truncate text-[0.62rem] text-mist"><FilterableValue value={crm.defect} onFilter={() => setFilter("defect", crm.defect)} onClear={() => setFilter("defect", "all")} /></p>
                  </div>
                  <div className="col-span-1 lg:col-span-2">
                    <p className="truncate text-[0.68rem] text-mist"><TeamContact name={crm.tech} onVisits={() => { setFilter("tech", crm.tech); setLocation("/visitas"); }} onCrms={() => setFilter("tech", filters.tech === crm.tech ? "all" : crm.tech)} /></p>
                  </div>
                  <div className="col-span-1 text-left lg:text-right">
                    <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[0.58rem] font-medium", statusStyle[status])}>
                      {statusLabel[status]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
        <p className="mt-3 flex items-center gap-1.5 text-[0.62rem] text-mist/60">
          <Building className="size-3" /> CRMs enviados ao laboratório não entram no cálculo de SLA da assistência.
        </p>
      </section>
    </div>
  );
}
