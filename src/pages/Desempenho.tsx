import { AlertTriangle, CheckCircle2, Clock, FlaskConical, Hourglass, ShieldCheck } from "lucide-react";
import { ChartCard, KpiCard, Pill, SectionHeading } from "@/components/ui-kit/Cards";
import { Reveal } from "@/components/ui-kit/Reveal";
import { Gauge } from "@/components/charts/Gauge";
import { RateLine } from "@/components/charts/RateLine";
import { FilterBar } from "@/components/layout/FilterBar";
import { PageHeader } from "@/components/layout/PageHeader";
import { useDashboard } from "@/context/DashboardContext";
import { formatDate } from "@/lib/analytics";
import { focusDashboardElement } from "@/lib/focusDashboard";
import { TeamContact } from "@/components/ui-kit/TeamContact";
import { useLocation } from "wouter";
import { totvsCrmUrl } from "@/lib/totvs";

export default function Desempenho() {
  const { insights, slaDays, filters, setFilter } = useDashboard();
  const [, setLocation] = useLocation();
  const { sla, ett } = insights;
  const focus = (id: string) => focusDashboardElement(id);

  return (
    <div className="container">
      <PageHeader
        eyebrow="Desempenho regulatório"
        title={
          <>
            Prazo e <span className="italic text-rose">efetividade</span>
          </>
        }
        description="O SLA mede o cumprimento de prazo dos CRMs atendidos pela assistência — os enviados ao laboratório ficam fora porque o prazo é do laboratório. O ETT mede a efetividade técnica dos envios laboratoriais."
        actions={<Pill tone="wine">Prazo de referência: {slaDays} dias</Pill>}
      />

      <FilterBar />

      <section className="pt-10">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <KpiCard label="SLA da assistência" value={sla.rate ?? 0} display={sla.rate === null ? "—" : undefined} decimals={1} suffix={sla.rate === null ? undefined : "%"} icon={ShieldCheck} hint={sla.rate === null ? "Sem CRMs fechados" : `${sla.total} CRMs de assistência`} onClick={() => focus("grafico-sla")} />
          <KpiCard label="Dentro do prazo" value={sla.within} icon={CheckCircle2} accent="steel" hint="fechados no prazo" delay={0.05} onClick={() => focus("grafico-sla")} />
          <KpiCard label="Fora do prazo" value={sla.out} icon={AlertTriangle} accent="rose" hint="acima do limite" delay={0.1} onClick={() => focus("grafico-fora-prazo")} />
          <KpiCard label="Em aberto" value={sla.pending} icon={Hourglass} hint="aguardando fechamento" delay={0.15} onClick={() => focus("grafico-sla")} />
          <KpiCard label="Tempo médio" value={sla.averageDays} decimals={1} suffix="dias" icon={Clock} accent="steel" hint="resolução dos CRMs" delay={0.2} onClick={() => focus("grafico-sla")} />
        </div>
      </section>

      <section id="grafico-sla" className="scroll-mt-28 pt-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal>
            <ChartCard
              title="SLA da assistência"
              subtitle="Percentual de CRMs fechados dentro do prazo."
              footer={`${sla.within} de ${sla.closed} CRMs fechados dentro de ${slaDays} dias corridos.`}
            >
              <div className="flex justify-center py-2">
                <Gauge value={sla.rate ?? 0} display={sla.rate === null ? "—" : undefined} size={210} label="SLA" tone="wine" />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/5 pt-4 text-center text-[0.64rem] text-mist">
                <div>
                  <p className="num text-base font-semibold text-emerald-300">{sla.within}</p>
                  <p>no prazo</p>
                </div>
                <div>
                  <p className="num text-base font-semibold text-rose">{sla.out}</p>
                  <p>fora</p>
                </div>
                <div>
                  <p className="num text-base font-semibold text-amber-200">{sla.pending}</p>
                  <p>em aberto</p>
                </div>
              </div>
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-2">
            <ChartCard
              title="Evolução mensal do SLA"
              subtitle="Percentual de aderência por mês de abertura do CRM."
              footer="Meses sem CRMs fechados não são plotados."
            >
              <RateLine
                data={sla.byMonth}
                color="#c04a5f"
                label="SLA"
                mode="sla"
                height={300}
                selectedMonth={filters.monthFrom === filters.monthTo ? filters.monthFrom : null}
                onSelectMonth={(month) => {
                  const active = filters.monthFrom === month && filters.monthTo === month;
                  setFilter("monthFrom", active ? 1 : month);
                  setFilter("monthTo", active ? 12 : month);
                }}
              />
            </ChartCard>
          </Reveal>
        </div>
      </section>

      <section className="pt-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <ChartCard title="SLA por técnico" subtitle="Aderência ao prazo entre os CRMs de assistência de cada técnico.">
              <div className="space-y-4 pt-1">
                {insights.techs
                  .filter((tech) => tech.slaTotal > 0)
                  .sort((a, b) => (b.slaRate ?? 0) - (a.slaRate ?? 0))
                  .map((tech) => (
                    <div key={tech.name}>
                      <div className="mb-1.5 flex items-center justify-between text-[0.72rem]">
                            <span className="text-ink/85"><TeamContact name={tech.name} onVisits={() => { setFilter("tech", tech.name); setLocation("/visitas"); }} onCrms={() => setFilter("tech", filters.tech === tech.name ? "all" : tech.name)} /></span>
                        <span className="num text-mist">
                          <span className="font-semibold text-ink">{tech.slaRate?.toFixed(1)}%</span> · {tech.slaTotal} CRMs
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-wine to-rose transition-all duration-700"
                          style={{ width: `${tech.slaRate ?? 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06}>
            <ChartCard title="Parâmetro de cálculo" subtitle="Prazo oficial usado em toda a leitura de SLA.">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
                <span className="block text-[0.6rem] tracking-[0.18em] text-mist/60 uppercase">Prazo fixo</span>
                <span className="num mt-1 block text-2xl text-ink">{slaDays} dias corridos</span>
              </div>
              <p className="mt-4 text-[0.7rem] leading-relaxed text-mist">
                O cálculo considera apenas CRMs marcados como <strong className="text-ink">não enviados ao laboratório</strong> e
                com data de fechamento. CRMs em aberto aparecem separados e não entram no percentual.
              </p>
            </ChartCard>
          </Reveal>
        </div>
      </section>

      <section id="grafico-fora-prazo" className="scroll-mt-28 pt-16">
        <SectionHeading
          eyebrow="Exceções"
          title="CRMs fora do prazo"
          description="Registros de assistência encerrados acima do limite configurado — base direta para planos de ação."
          actions={<Pill tone="wine">{sla.out} registros</Pill>}
        />
        <Reveal>
          <div className="panel grain overflow-hidden">
            {sla.outList.length ? (
              <>
                <div className="hidden grid-cols-12 gap-3 border-b border-white/5 px-5 py-3 text-[0.56rem] tracking-[0.16em] text-mist/80 uppercase lg:grid">
                  <span className="col-span-1">CRM</span>
                  <span className="col-span-3">Cliente</span>
                  <span className="col-span-3">Produto / defeito</span>
                  <span className="col-span-2">Técnico</span>
                  <span className="col-span-2">Fechamento</span>
                  <span className="col-span-1 text-right">Dias</span>
                </div>
                {sla.outList.map((crm) => (
                  <div key={crm.crm} className="grid grid-cols-2 gap-3 border-b border-white/5 px-5 py-3.5 last:border-0 hover:bg-white/[0.02] lg:grid-cols-12 lg:items-center">
                    {crm.crm ? <a href={totvsCrmUrl(crm.crm)} target="_blank" rel="noreferrer" className="num col-span-1 text-[0.72rem] text-ink underline decoration-white/20 underline-offset-4 hover:text-rose hover:decoration-rose" title="Abrir CRM no TOTVS">#{crm.crm}</a> : <span className="num col-span-1 text-[0.72rem] text-ink">—</span>}
                    <span className="col-span-1 truncate text-right text-[0.72rem] text-ink lg:col-span-3 lg:text-left">{crm.client}</span>
                    <span className="col-span-1 min-w-0 lg:col-span-3">
                      <span className="block truncate text-[0.7rem] text-ink/85">{crm.product}</span>
                      <span className="block truncate text-[0.6rem] text-mist">{crm.defect}</span>
                    </span>
                    <span className="col-span-1 truncate text-[0.68rem] text-mist lg:col-span-2">{crm.tech}</span>
                    <span className="num col-span-1 text-[0.66rem] text-mist lg:col-span-2">{crm.closed ? formatDate(crm.closed) : "—"}</span>
                    <span className="num col-span-1 text-left text-[0.72rem] font-semibold text-rose lg:text-right">{crm.days}d</span>
                  </div>
                ))}
              </>
            ) : (
              <p className="px-5 py-10 text-center text-sm text-mist">Nenhum CRM fora do prazo no recorte atual.</p>
            )}
          </div>
        </Reveal>
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="ETT · laboratório"
          title="Efetividade técnica"
          description="Envio ao laboratório e desfecho da análise. Quando um material enviado retorna não procedente, a falha é atribuída à assistência técnica."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal>
            <ChartCard title="ETT" subtitle="Procedência sobre o total enviado ao laboratório." footer={`${ett.proceed} procedentes de ${ett.total} envios.`}>
              <div className="flex justify-center py-2">
                <Gauge value={ett.rate ?? 0} display={ett.rate === null ? "—" : undefined} size={210} label="ETT" tone="steel" />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/5 pt-4 text-center text-[0.64rem] text-mist">
                <div>
                  <p className="num text-base font-semibold text-ink">{ett.total}</p>
                  <p>envios</p>
                </div>
                <div>
                  <p className="num text-base font-semibold text-emerald-300">{ett.proceed}</p>
                  <p>procedentes</p>
                </div>
                <div>
                  <p className="num text-base font-semibold text-rose">{ett.notProceed}</p>
                  <p>falhas</p>
                </div>
              </div>
            </ChartCard>
          </Reveal>
          <Reveal delay={0.06} className="lg:col-span-2">
            <ChartCard title="Evolução mensal do ETT" subtitle="Procedência dos envios ao laboratório, por mês de abertura.">
              <RateLine
                data={ett.byMonth}
                color="#6e9bff"
                label="ETT"
                mode="ett"
                height={300}
                selectedMonth={filters.monthFrom === filters.monthTo ? filters.monthFrom : null}
                onSelectMonth={(month) => {
                  const active = filters.monthFrom === month && filters.monthTo === month;
                  setFilter("monthFrom", active ? 1 : month);
                  setFilter("monthTo", active ? 12 : month);
                }}
              />
            </ChartCard>
          </Reveal>
        </div>
      </section>

      <section className="pt-4">
        <Reveal>
          <ChartCard
            title="Falhas atribuídas à assistência"
            subtitle="Materiais enviados ao laboratório que retornaram como não procedentes."
            actions={<Pill tone="wine">{ett.notProceed} registros</Pill>}
          >
            {ett.failures.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[0.72rem]">
                  <thead>
                    <tr className="border-b border-white/5 text-[0.56rem] tracking-[0.14em] text-mist/80 uppercase">
                      <th className="py-2 pr-4 font-medium">CRM</th>
                      <th className="py-2 pr-4 font-medium">Cliente</th>
                      <th className="py-2 pr-4 font-medium">Produto</th>
                      <th className="py-2 pr-4 font-medium">Defeito</th>
                      <th className="py-2 pr-4 font-medium">Técnico</th>
                      <th className="py-2 pr-4 font-medium">Abertura</th>
                      <th className="py-2 text-right font-medium">Causa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ett.failures.map((crm) => (
                      <tr key={crm.crm} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                        <td className="num py-2.5 pr-4 text-ink">
                          {crm.crm ? <a href={totvsCrmUrl(crm.crm)} target="_blank" rel="noreferrer" className="underline decoration-white/20 underline-offset-4 hover:text-rose hover:decoration-rose" title="Abrir CRM no TOTVS">#{crm.crm}</a> : <span>—</span>}
                        </td>
                        <td className="max-w-[180px] truncate py-2.5 pr-4 text-ink/85">{crm.client}</td>
                        <td className="max-w-[170px] truncate py-2.5 pr-4 text-mist">{crm.product}</td>
                        <td className="max-w-[150px] truncate py-2.5 pr-4 text-mist">{crm.defect}</td>
                        <td className="py-2.5 pr-4 text-mist">{crm.tech}</td>
                        <td className="num py-2.5 pr-4 text-mist">{crm.opened ? formatDate(crm.opened) : "—"}</td>
                        <td className="py-2.5 text-right text-rose">{crm.cause}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-mist">Nenhuma falha de assistência no recorte atual.</p>
            )}
          </ChartCard>
        </Reveal>
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-steel/15 bg-steel/[0.04] p-4 text-[0.68rem] leading-relaxed text-mist">
          <FlaskConical className="mt-0.5 size-4 shrink-0 text-steel" />
          <p>
            <strong className="text-ink">Regra do ETT:</strong> percentual de CRMs enviados ao laboratório cujo laudo foi procedente. Todo
            envio não procedente é contabilizado como falha da assistência técnica, pois indica análise inicial imprecisa.
          </p>
        </div>
      </section>

      <section className="pt-4">
        <Reveal>
          <ChartCard title="ETT por técnico" subtitle="Envios ao laboratório e procedência no recorte atual.">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {insights.techs.filter((tech) => tech.lab > 0).sort((a, b) => b.lab - a.lab).map((tech) => (
                <button
                  key={tech.name}
                  type="button"
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-3 text-left transition-colors hover:border-steel/30 hover:bg-steel/[0.05]"
                  onClick={() => setFilter("tech", filters.tech === tech.name ? "all" : tech.name)}
                >
                  <TeamContact name={tech.name} onVisits={() => { setFilter("tech", tech.name); setLocation("/visitas"); }} onCrms={() => setFilter("tech", tech.name)} />
                  <span className="num text-[0.7rem] text-mist">{tech.lab} envios</span>
                </button>
              ))}
            </div>
          </ChartCard>
        </Reveal>
      </section>
    </div>
  );
}
