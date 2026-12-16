import { Link } from "wouter";
import { useDashboard } from "@/context/DashboardContext";
import { formatDate } from "@/lib/analytics";

export function SiteFooter() {
  const { source, dataset, slaDays } = useDashboard();
  return (
    <footer className="relative mt-24 border-t border-white/[0.06]">
      <div className="container py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <img src="/brand/advance-light.png" alt="Advance Tintas e Vernizes" className="h-9 w-auto" />
            <p className="mt-5 text-sm leading-relaxed text-mist">
              Indicadores da Assistência Técnica: visitas, reclamações, SLA e ETT da operação ASTEC, com dados históricos e revisões de desempenho.
            </p>
            <p className="mt-4 text-[0.68rem] tracking-wide text-mist/60">
              Fonte: {dataset.meta.source} · ano-base {dataset.meta.year} · prazo de SLA de {slaDays} dias
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm">
            <div className="space-y-2.5">
              <p className="eyebrow mb-4 text-[0.6rem]">Painéis</p>
              <Link href="/visitas" className="block text-mist transition-colors hover:text-ink">
                Visitas técnicas
              </Link>
              <Link href="/reclamacoes" className="block text-mist transition-colors hover:text-ink">
                Reclamações
              </Link>
              <Link href="/desempenho" className="block text-mist transition-colors hover:text-ink">
                SLA &amp; ETT
              </Link>
            </div>
            <div className="space-y-2.5">
              <p className="eyebrow mb-4 text-[0.6rem]">Institucional</p>
              <Link href="/equipe" className="block text-mist transition-colors hover:text-ink">
                Equipe técnica
              </Link>
              <Link href="/metodologia" className="block text-mist transition-colors hover:text-ink">
                Metodologia
              </Link>
              <Link href="/dados" className="block text-mist transition-colors hover:text-ink">
                Dados &amp; sincronização
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/5 pt-6 text-[0.66rem] text-mist/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {dataset.meta.year} Advance Tintas e Vernizes. Uso interno.</p>
          <p className="num">
            Dados atualizados em {formatDate(source.updatedAt.slice(0, 10))} · {source.kind === "linked" ? "arquivo vinculado" : source.kind === "upload" ? "arquivo importado" : "base embutida"}
          </p>
        </div>
      </div>
    </footer>
  );
}
