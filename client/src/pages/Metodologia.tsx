import { ArrowUpRight, Ban, CalendarCheck, FileSpreadsheet, Filter, FlaskConical, Info, ShieldCheck, Timer } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pill, SectionHeading } from "@/components/ui-kit/Cards";
import { Reveal } from "@/components/ui-kit/Reveal";
import { useDashboard } from "@/context/DashboardContext";
import { formatDate } from "@/lib/analytics";

const rules = [
  {
    icon: CalendarCheck,
    title: "Visitas por período",
    body: "Dias consecutivos no mesmo cliente e técnico formam um único período de visita. Cinco dias seguidos na Facchini contam como uma viagem. Finais de semana entre os dias de atendimento não quebram o período.",
    formula: "período = dias contínuos no mesmo cliente",
  },
  {
    icon: CalendarCheck,
    title: "Visitas por dia",
    body: "Cada dia de agenda conta individualmente. Os cinco dias da viagem anterior somam cinco dias em campo. É a métrica usada nos mapas de calor e na produtividade diária.",
    formula: "dias = cada data de atendimento registrada",
  },
  {
    icon: Timer,
    title: "SLA da assistência",
    body: "Percentual de CRMs de assistência fechados dentro do prazo. CRMs enviados ao laboratório são excluídos, pois o prazo é do laboratório. CRMs em aberto aparecem à parte e não entram no denominador.",
    formula: "SLA = fechados no prazo ÷ fechados de assistência",
  },
  {
    icon: FlaskConical,
    title: "ETT do laboratório",
    body: "Percentual de materiais enviados ao laboratório com laudo procedente. Todo envio não procedente é tratado como falha da assistência técnica, pois sinaliza análise inicial imprecisa.",
    formula: "ETT = procedentes ÷ enviados ao laboratório",
  },
  {
    icon: Filter,
    title: "Filtros e cruzamentos",
    body: "Todos os gráficos reagem ao mesmo conjunto de filtros. Produto, defeito e situação de SLA afetam os CRMs; cidade, motivo e período afetam visitas e reclamações. O tipo de cliente conecta Revenda a Loja e Indústria a Indústria. Como o CRM não traz cidade, ele herda a cidade predominante do cliente na agenda.",
    formula: "filtros globais → visitas + CRMs recalculados",
  },
  {
    icon: FileSpreadsheet,
    title: "Base de dados",
    body: "A leitura usa as abas BASE_GERAL (agenda de visitas) e BASE_CRM (reclamações). O painel considera todos os anos disponíveis no histórico. A planilha pode ser importada ou vinculada na página de dados para atualização do painel.",
    formula: "BASE_GERAL + BASE_CRM · histórico completo",
  },
];

export default function Metodologia() {
  const { dataset, source } = useDashboard();

  return (
    <div className="container">
      <PageHeader
        eyebrow="Metodologia"
        title={
          <>
            Como cada número é <span className="italic text-rose">construído</span>
          </>
        }
        description="Regras explícitas e reproduzíveis para que qualquer indicador deste painel possa ser conferido no painel — da linha da planilha ao gráfico na tela."
        actions={<Pill tone="steel">Ano-base {dataset.meta.year}</Pill>}
      />

      <Reveal>
        <section className="relative isolate overflow-hidden rounded-3xl border border-wine-bright/35 bg-gradient-to-br from-wine/30 via-[#111b32] to-[#08101f] p-6 shadow-[0_24px_80px_-32px_rgba(192,74,95,0.75)] md:p-8 lg:p-10">
          <div className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-wine-bright/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 size-64 rounded-full bg-steel/10 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-rose/35 bg-rose/10 px-3 py-1.5 text-[0.62rem] font-semibold tracking-[0.16em] text-rose uppercase">
                  <FileSpreadsheet className="size-3.5" /> Documento oficial
                </span>
                <span className="text-[0.65rem] tracking-[0.16em] text-mist/60 uppercase">Leitura recomendada</span>
              </div>
              <h2 className="mt-5 max-w-2xl font-display text-3xl leading-tight text-ink md:text-5xl">
                Procedimento da <span className="italic text-rose">Assistência Técnica</span>
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist md:text-base">
                Consulte o documento que orienta a execução do atendimento técnico e estabelece as referências usadas na leitura deste painel.
                Ele é a fonte oficial para compreender o fluxo, os critérios e o prazo aplicado aos indicadores.
              </p>
            </div>
            <a
              href="/docs/procedimento-assistencia-tecnica.pdf"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-wine-bright px-6 py-4 text-sm font-semibold text-white shadow-[0_18px_40px_-16px_rgba(192,74,95,0.95)] transition-all hover:-translate-y-0.5 hover:bg-[#d15a6d] focus-visible:ring-2 focus-visible:ring-rose focus-visible:outline-none lg:min-w-64"
            >
              Abrir procedimento
              <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
          <div className="relative mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-[0.66rem] text-mist/65">
            <span>PDF da assistência técnica</span>
            <span className="text-rose/70">•</span>
            <span>Abre em nova aba</span>
          </div>
        </section>
      </Reveal>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rules.map((rule, index) => (
          <Reveal key={rule.title} delay={index * 0.04}>
            <article className="panel panel-hover grain h-full p-6">
              <span className="flex size-9 items-center justify-center rounded-lg border border-wine-bright/20 bg-wine/10">
                <rule.icon className="size-4 text-rose" strokeWidth={1.7} />
              </span>
              <h2 className="mt-5 text-2xl text-ink">{rule.title}</h2>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-mist">{rule.body}</p>
              <p className="num mt-4 rounded-lg border border-white/5 bg-black/20 px-3 py-2 text-[0.68rem] text-[#d9c7a3]">{rule.formula}</p>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="Escopo"
          title="O que entra e o que fica fora"
          description="A base é filtrada na origem para que os indicadores reflitam apenas atendimento técnico efetivo."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <div className="panel grain h-full p-6">
              <div className="flex items-center gap-3">
                <Ban className="size-4 text-rose" />
                <h3 className="text-xl text-ink">Exclusões aplicadas</h3>
              </div>
              <ul className="mt-5 space-y-3 text-[0.8rem] leading-relaxed text-mist">
                <li className="flex gap-3">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose" />
                  <span>
                    <strong className="text-ink">Acompanhantes:</strong> registros com status “Acompanhante” não entram em visitas,
                    rankings, SLA ou qualquer outro indicador. No tratamento da base são excluídos{" "}
                    <strong className="text-ink">{dataset.meta.excluded.acompanhante}</strong> registros.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose" />
                  <span>
                    <strong className="text-ink">Compromissos pessoais:</strong> visitas registradas como médico, exame, levar carro,
                    dentista, banco, folga, férias ou feriado são descartadas por palavra-chave.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose" />
                  <span>
                    <strong className="text-ink">Classificação NV:</strong> clientes marcados como “NV” na coluna de tipo do Dicionário,
                    como cursos e treinamentos, não são contabilizados como visitas, períodos, dias, cidades ou clientes.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose" />
                  <span>
                    <strong className="text-ink">Registros incompletos:</strong> linhas sem data ou cliente válido não são contabilizadas.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose" />
                  <span>
                    <strong className="text-ink">SLA:</strong> CRMs enviados ao laboratório não entram no cálculo da assistência.
                    <strong className="text-ink"> ETT:</strong> considera exclusivamente os CRMs enviados ao laboratório.
                  </span>
                </li>
              </ul>
              <p className="mt-5 flex items-center gap-2 border-t border-white/5 pt-4 text-[0.66rem] text-mist/60">
                <Info className="size-3.5" /> A mesma regra é aplicada quando uma nova planilha é importada no navegador.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="panel grain h-full p-6">
              <div className="flex items-center gap-3">
                <ShieldCheck className="size-4 text-steel" />
                <h3 className="text-xl text-ink">Prazo do SLA</h3>
              </div>
              <p className="mt-3 text-[0.78rem] leading-relaxed text-mist">
                O prazo de referência usado nos gráficos é fixo e segue o procedimento oficial da assistência técnica.
              </p>
              <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
                <span className="block text-[0.58rem] tracking-[0.18em] text-mist/60 uppercase">Prazo de referência</span>
                <span className="num mt-1 block text-2xl text-ink">{dataset.meta.slaDays} dias corridos</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="Rastreabilidade"
          title="Rastreabilidade da informação"
          description="Cada gráfico deriva das mesmas duas tabelas de origem. Esta é a trilha para conferência."
        />
        <Reveal>
          <div className="panel grain overflow-hidden">
            <div className="grid grid-cols-12 gap-3 border-b border-white/5 px-5 py-3 text-[0.56rem] tracking-[0.16em] text-mist/80 uppercase">
              <span className="col-span-4">Indicador</span>
              <span className="col-span-5">Origem</span>
              <span className="col-span-3 text-right">Cálculo</span>
            </div>
            {[
              ["Períodos de visita", "BASE_GERAL · data, técnico, cliente", "Dias consecutivos agrupados"],
              ["Dias em campo", "BASE_GERAL · uma linha por dia", "Contagem simples"],
              ["Reclamações", "BASE_CRM · todos os CRMs do ano", "Contagem simples"],
              ["SLA", "BASE_CRM · enviado ao laboratório = NÃO", "Fechados ≤ prazo ÷ fechados"],
              ["ETT", "BASE_CRM · enviado ao laboratório = SIM", "Procedentes ÷ envios"],
              ["Produto × defeito", "BASE_CRM · produto e defeito", "Contagem cruzada"],
            ].map(([indicator, origin, calc]) => (
              <div key={indicator} className="grid grid-cols-1 gap-1 border-b border-white/5 px-5 py-3.5 text-[0.72rem] last:border-0 md:grid-cols-12 md:gap-3">
                <span className="text-ink md:col-span-4">{indicator}</span>
                <span className="text-mist md:col-span-5">{origin}</span>
                <span className="num text-[0.66rem] text-mist/70 md:col-span-3 md:text-right">{calc}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="panel grain p-5">
            <p className="eyebrow text-[0.56rem]">Base atual</p>
            <p className="mt-2 text-sm text-ink">{source.label}</p>
            <p className="num mt-1 text-[0.66rem] text-mist">
              {dataset.visits.length} dias de visita · {dataset.crms.length} CRMs · atualização{" "}
              {formatDate(source.updatedAt.slice(0, 10))}
            </p>
          </div>
          <div className="panel grain p-5">
            <p className="eyebrow text-[0.56rem]">Reprodutibilidade</p>
            <p className="mt-2 text-[0.78rem] leading-relaxed text-mist">
              Os dados embutidos são gerados por um script versionado no projeto, a partir da planilha oficial. Importações
              posteriores passam pelo mesmo parser no navegador.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
