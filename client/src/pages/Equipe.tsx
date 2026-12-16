import { Award, FlaskConical, Route, Timer, Users } from "lucide-react";
import { FilterBar } from "@/components/layout/FilterBar";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeading } from "@/components/ui-kit/Cards";
import { TeamAvatar } from "@/components/ui-kit/TeamAvatar";
import { Reveal } from "@/components/ui-kit/Reveal";
import { useDashboard } from "@/context/DashboardContext";
import { TEAM } from "@/data/constants";
import { TeamContact } from "@/components/ui-kit/TeamContact";
import { useLocation } from "wouter";

export default function Equipe() {
  const { insights, setFilter } = useDashboard();
  const [, setLocation] = useLocation();
  const filterTech = (name: string, path: "/visitas" | "/reclamacoes") => {
    setFilter("tech", name);
    setLocation(path);
  };

  const enriched = TEAM.map((member) => {
    const stats = insights.techs.find((tech) => tech.name === member.name);
    return {
      ...member,
      visits: stats?.visits ?? 0,
      days: stats?.days ?? 0,
      crms: stats?.crms ?? 0,
      lab: stats?.lab ?? 0,
      slaRate: stats?.slaRate ?? null,
      slaTotal: stats?.slaTotal ?? 0,
    };
  });

  return (
    <div className="container">
      <PageHeader
        eyebrow="Equipe técnica"
        title={
          <>
            Equipe técnica
          </>
        }
        description="Os profissionais responsáveis pela assistência técnica da Advance Tintas e Vernizes. Cada número deste painel nasce do trabalho em campo desta equipe."
        actions={
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-[0.66rem] text-mist">
            <Users className="size-3.5 text-rose" /> {TEAM.length} profissionais
          </span>
        }
      />

      <FilterBar />

      <section className="pt-10">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {enriched.map((member, index) => (
            <Reveal key={member.name} delay={index * 0.06}>
              <article className="panel panel-hover grain group relative h-full overflow-hidden p-6">
                <span className="pointer-events-none absolute -right-4 -bottom-10 font-display text-[8rem] leading-none text-white/[0.035] transition-colors duration-500 group-hover:text-wine/15">
                  {member.initials}
                </span>
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <TeamAvatar name={member.name} initials={member.initials} defaultPhoto={member.photo} />
                    {member.badge !== "Equipe ASTEC" ? (
                      <span className="flex items-center gap-1.5 rounded-full border border-[#d9c7a3]/25 bg-[#d9c7a3]/[0.06] px-2.5 py-1 text-[0.58rem] tracking-wide text-[#d9c7a3]">
                        <Award className="size-3" /> {member.badge}
                      </span>
                    ) : (
                      <span className="rounded-full border border-white/10 px-2.5 py-1 text-[0.58rem] text-mist/70">Equipe ASTEC</span>
                    )}
                  </div>

                  <h2 className="mt-6 font-display text-[1.85rem] leading-tight text-ink">
                    <TeamContact name={member.name} onVisits={() => filterTech(member.name, "/visitas")} onCrms={() => filterTech(member.name, "/reclamacoes")} />
                  </h2>
                  <p className="mt-1 text-[0.72rem] tracking-wide text-mist">{member.role}</p>
                  {!member.visits && !member.crms ? (
                    <p className="mt-2 text-[0.6rem] text-mist/50">Sem registros no recorte atual.</p>
                  ) : null}

                  <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/5 pt-5 text-center">
                    <div>
                      <p className="num text-xl font-semibold text-ink">{member.visits || "—"}</p>
                      <p className="mt-0.5 text-[0.56rem] tracking-[0.12em] text-mist/60 uppercase">períodos</p>
                    </div>
                    <div>
                      <p className="num text-xl font-semibold text-ink">{member.days || "—"}</p>
                      <p className="mt-0.5 text-[0.56rem] tracking-[0.12em] text-mist/60 uppercase">dias</p>
                    </div>
                    <div>
                      <p className="num text-xl font-semibold text-ink">{member.crms || "—"}</p>
                      <p className="mt-0.5 text-[0.56rem] tracking-[0.12em] text-mist/60 uppercase">CRMs</p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5">
                    <span className="flex items-center gap-1.5 text-[0.62rem] text-mist">
                      <Timer className="size-3.5 text-rose" /> SLA
                    </span>
                    <span className="num text-[0.78rem] font-semibold text-ink">
                      {member.slaRate === null ? "—" : `${member.slaRate.toFixed(1)}%`}
                      <span className="ml-1 text-[0.56rem] font-normal text-mist/60">{member.slaTotal} CRMs</span>
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}

          <Reveal delay={0.3}>
            <article className="panel grain relative flex h-full flex-col justify-center gap-4 overflow-hidden p-6">
              <div className="pointer-events-none absolute -top-16 right-0 h-40 w-40 rounded-full bg-wine/20 blur-3xl" />
              <p className="eyebrow text-[0.58rem]">Composição</p>
              <h2 className="font-display text-3xl leading-tight text-ink">
                Coordenação, inspeção e <span className="italic text-rose">campo</span>
              </h2>
              <p className="text-sm leading-relaxed text-mist">
                A equipe combina coordenação técnica e comercial, inspeção de pintura certificada e atendimento técnico
                especializado, com atuação coordenada para acompanhar o SLA e o ETT.
              </p>
              <div className="flex flex-wrap gap-2 text-[0.62rem] text-mist">
                <span className="rounded-full border border-white/10 px-2.5 py-1">Inspetor Nível 2</span>
                <span className="rounded-full border border-white/10 px-2.5 py-1">Inspetor Nível 1</span>
                <span className="rounded-full border border-white/10 px-2.5 py-1">Assistência técnica</span>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="Comparativo"
          title="Desempenho por profissional"
          description="Consolidado histórico com base nos filtros globais do painel."
        />
        <Reveal>
          <div className="panel grain overflow-hidden">
            <div className="hidden grid-cols-12 gap-3 border-b border-white/5 px-5 py-3 text-[0.56rem] tracking-[0.16em] text-mist/80 uppercase md:grid">
              <span className="col-span-4">Profissional</span>
              <span className="col-span-2 text-right">Períodos</span>
              <span className="col-span-2 text-right">Dias</span>
              <span className="col-span-2 text-right">CRMs</span>
              <span className="col-span-1 text-right">Lab</span>
              <span className="col-span-1 text-right">SLA</span>
            </div>
            {enriched.map((member) => (
              <div key={member.name} className="grid grid-cols-3 gap-3 border-b border-white/5 px-5 py-4 last:border-0 hover:bg-white/[0.02] md:grid-cols-12 md:items-center">
                <div className="col-span-3 md:col-span-4">
                  <p className="text-[0.8rem] text-ink"><TeamContact name={member.name} onVisits={() => filterTech(member.name, "/visitas")} onCrms={() => filterTech(member.name, "/reclamacoes")} /></p>
                  <p className="text-[0.6rem] text-mist">{member.role}</p>
                </div>
                <span className="num col-span-1 text-right text-[0.78rem] text-ink md:col-span-2">{member.visits}</span>
                <span className="num col-span-1 text-right text-[0.78rem] text-ink md:col-span-2">{member.days}</span>
                <span className="num col-span-1 text-right text-[0.78rem] text-ink md:col-span-2">{member.crms}</span>
                <span className="num col-span-1 flex items-center justify-end gap-1 text-[0.72rem] text-mist md:col-span-1">
                  <FlaskConical className="size-3 text-steel md:hidden" />
                  {member.lab}
                </span>
                <span className="num col-span-2 text-right text-[0.78rem] font-semibold text-rose md:col-span-1">
                  {member.slaRate === null ? "—" : `${member.slaRate.toFixed(0)}%`}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
        <p className="mt-4 flex items-center gap-2 text-[0.65rem] text-mist/60">
          <Route className="size-3.5" /> Períodos = viagens técnicas agrupadas; dias = atendimentos diários. SLA considera apenas CRMs de assistência fechados.
        </p>
      </section>
    </div>
  );
}
