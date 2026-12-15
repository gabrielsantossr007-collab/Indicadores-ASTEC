import { motion } from "framer-motion";
import { CheckCircle2, Cloud, Download, FileSpreadsheet, FolderSync, Link2, Loader2, RefreshCw, RotateCcw, ShieldCheck, Unlink, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pill, SectionHeading } from "@/components/ui-kit/Cards";
import { useDashboard } from "@/context/DashboardContext";
import { formatDate } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export default function Dados() {
  const { dataset, source, importFile, linkFile, resumeLinkedFile, unlinkFile, resetDataset, syncSupported, linked, linkNeedsPermission, slaDays } = useDashboard();
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      await importFile(file);
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `indicadores-astec-${dataset.meta.year}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Dados exportados", { description: "Arquivo JSON gerado para conferência externa." });
  };

  const kindLabel = linkNeedsPermission ? "Permissão pendente" : source.kind === "linked" ? "Arquivo vinculado" : source.kind === "upload" ? "Arquivo importado" : source.kind === "shared" ? "Base compartilhada" : "Base embutida";



  return (
    <div className="container">
      <PageHeader
        eyebrow="Dados & sincronização"
        title={
          <>
            Dados do painel, <span className="italic text-rose">atualizados</span>
          </>
        }
        description="O painel abre com uma base histórica embutida. Importe ou vincule a planilha para atualizar os indicadores neste navegador, sem login."
        actions={
          <Pill tone={linked ? "success" : "neutral"}>
            <span className={cn("size-1.5 rounded-full", linked ? "bg-emerald-400" : linkNeedsPermission ? "bg-amber-300" : "bg-mist/60")} />
            {kindLabel}
          </Pill>
        }
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="panel grain relative overflow-hidden p-6 lg:col-span-2">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="eyebrow text-[0.56rem]">Fonte ativa</p>
              <p className="mt-2 font-display text-2xl text-ink">{source.fileName ?? dataset.meta.source}</p>
              <p className="mt-1 text-[0.72rem] text-mist">{source.label}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-wine-bright px-4 text-[0.72rem] font-semibold text-white transition-transform hover:scale-[1.02]"
              >
                {loading ? <Loader2 className="size-3.5 animate-spin" /> : <UploadCloud className="size-3.5" />}
                Importar planilha
              </button>
              <button
                type="button"
                onClick={exportData}
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 text-mist transition-colors hover:text-ink"
                aria-label="Exportar dados"
                title="Exportar dados em JSON"
              >
                <Download className="size-3.5" />
              </button>

            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Ano-base", value: dataset.meta.year },
              { label: "Dias de visita", value: dataset.visits.length },
              { label: "CRMs", value: dataset.crms.length },
              { label: "Prazo SLA", value: `${slaDays} d` },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-3">
                <p className="num text-lg font-semibold text-ink">{item.value}</p>
                <p className="mt-0.5 text-[0.56rem] tracking-[0.14em] text-mist/60 uppercase">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/5 pt-4 text-[0.66rem] text-mist">
            <span className="flex items-center gap-1.5">
              <RefreshCw className="size-3" /> Última atualização: {formatDate(source.updatedAt.slice(0, 10))}
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3 text-emerald-400" /> Leitura 100% no navegador
            </span>
          </div>
        </div>

        <div className="panel grain flex flex-col gap-3 p-6">
          <p className="eyebrow text-[0.56rem]">Atualização contínua</p>
          <h2 className="text-2xl leading-tight text-ink">
            Mantenha a planilha <span className="italic text-rose">atualizada</span>
          </h2>
          <p className="text-[0.74rem] leading-relaxed text-mist">
            O navegador acompanha o arquivo local a cada 15 segundos. Ao salvar a planilha no Excel, o painel se atualiza
            sozinho e mantém o vínculo neste navegador.
          </p>
          <p className="text-[0.64rem] leading-relaxed text-mist/65">
            A planilha permanece no seu computador. Cada navegador mantém sua própria cópia dos dados importados.
          </p>
          {linked ? (
            <button
              type="button"
              onClick={unlinkFile}
              className="mt-auto inline-flex h-9 items-center justify-center gap-2 rounded-full border border-white/10 text-[0.72rem] text-mist transition-colors hover:text-ink"
            >
              <Unlink className="size-3.5" /> Encerrar vínculo
            </button>
          ) : linkNeedsPermission ? (
            <button
              type="button"
              onClick={() => void resumeLinkedFile()}
              className="mt-auto inline-flex h-9 items-center justify-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 text-[0.72rem] text-amber-200 transition-colors hover:bg-amber-300/15"
            >
              <Link2 className="size-3.5" /> Restaurar acesso ao arquivo
            </button>
          ) : (
            <button
              type="button"
              onClick={linkFile}
              disabled={!syncSupported}
              className="mt-auto inline-flex h-9 items-center justify-center gap-2 rounded-full border border-steel/30 bg-steel/10 text-[0.72rem] text-steel transition-colors hover:bg-steel/15 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Link2 className="size-3.5" /> {syncSupported ? "Vincular planilha" : "Indisponível neste navegador"}
            </button>
          )}
          <p className="text-[0.6rem] leading-relaxed text-mist/60">
            {syncSupported
              ? linkNeedsPermission
                ? "O navegador preservou o vínculo, mas precisa que você autorize novamente a leitura do arquivo."
                : "Funciona no Chrome e Edge para desktop. O vínculo é salvo neste navegador e pode pedir autorização novamente por segurança."
              : "Use a importação manual neste navegador."}
          </p>
        </div>
      </section>

      <section className="pt-4">
        <motion.div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void handleFiles(event.dataTransfer.files);
          }}
          className={cn(
            "relative flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center transition-all duration-300",
            dragging ? "border-wine-bright bg-wine/10" : "border-white/12 bg-white/[0.015] hover:border-white/25",
          )}
        >
          <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
            <FileSpreadsheet className="size-5 text-rose" />
          </span>
          <p className="font-display text-2xl text-ink">Arraste sua planilha Excel aqui</p>
          <p className="max-w-md text-[0.74rem] leading-relaxed text-mist">
            Aceitamos arquivos <strong className="text-ink">.xlsx</strong>, <strong className="text-ink">.xlsm</strong> e <strong className="text-ink">.xls</strong> com as abas <strong className="text-ink">BASE_GERAL</strong> e <strong className="text-ink">BASE_CRM</strong>.
            O processamento começa localmente. A leitura e o armazenamento acontecem localmente neste navegador.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-1 inline-flex h-9 items-center gap-2 rounded-full border border-white/12 px-4 text-[0.72rem] text-ink transition-colors hover:border-wine-bright/50"
          >
            {loading ? <Loader2 className="size-3.5 animate-spin" /> : <FolderSync className="size-3.5" />}
            Selecionar arquivo
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xlsm,.xls"
            className="hidden"
            onChange={(event) => void handleFiles(event.target.files)}
          />
        </motion.div>
      </section>

      <section className="pt-16">
        <SectionHeading
          eyebrow="Como funciona"
          title="Três caminhos, mesma leitura"
          description="Escolha o modelo que combina com a rotina da equipe. Todos passam pelas mesmas regras de normalização e exclusão."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Base embutida",
              text: "O site já abre com a base histórica gerada a partir da planilha oficial. Nenhuma ação é necessária.",
              action: (
                <button type="button" onClick={resetDataset} className="inline-flex items-center gap-1.5 text-[0.7rem] text-rose hover:text-white">
                  <RotateCcw className="size-3" /> Restaurar base original
                </button>
              ),
            },
            {
              step: "02",
              title: "Importação manual",
              text: "Envie a planilha atualizada quando quiser. O painel recalcula na hora e mantém os dados neste navegador.",
              action: <span className="text-[0.7rem] text-mist/70">Ideal para uso pontual</span>,
            },
            {
              step: "03",
              title: "Arquivo vinculado",
              text: "Conecte o arquivo uma vez e o site monitora alterações salvas, atualizando os indicadores automaticamente.",
              action: <span className="text-[0.7rem] text-mist/70">Chrome e Edge para desktop</span>,
            },
          ].map((item) => (
            <div key={item.step} className="panel grain flex flex-col p-6">
              <span className="num text-[0.62rem] tracking-[0.2em] text-rose">{item.step}</span>
              <h3 className="mt-3 text-2xl text-ink">{item.title}</h3>
              <p className="mt-2 flex-1 text-[0.78rem] leading-relaxed text-mist">{item.text}</p>
              <div className="mt-4">{item.action}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="pt-16">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="panel grain p-6">
            <p className="eyebrow text-[0.56rem]">Qualidade da base</p>
            <h3 className="mt-2 text-2xl text-ink">Registros tratados</h3>
            <div className="mt-5 space-y-3 text-[0.76rem]">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-mist">Acompanhantes excluídos</span>
                <span className="num text-ink">{dataset.meta.excluded.acompanhante}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-mist">Compromissos pessoais excluídos</span>
                <span className="num text-ink">{dataset.meta.excluded.pessoal}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-mist">Registros NV excluídos</span>
                <span className="num text-ink">{dataset.meta.excluded.naoVisita ?? 0}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-mist">Registros incompletos</span>
                <span className="num text-ink">{dataset.meta.excluded.incompleto}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-mist">CRMs enviados ao laboratório</span>
                <span className="num text-ink">{dataset.crms.filter((c) => c.lab === "SIM").length}</span>
              </div>
            </div>
          </div>
          <div className="panel grain p-6">
            <p className="eyebrow text-[0.56rem]">Checklist</p>
            <h3 className="mt-2 text-2xl text-ink">Antes de importar</h3>
            <ul className="mt-5 space-y-3 text-[0.76rem] text-mist">
              {[
                "A planilha contém as abas BASE_GERAL e BASE_CRM.",
                "As datas estão no formato de data do Excel.",
                "As linhas podem conter qualquer ano disponível no histórico.",
                "A coluna de status distingue Acompanhante de Responsável.",
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-white/5 pt-4 text-[0.62rem] text-mist/60">
              A planilha de exemplo foi lida em {formatDate(dataset.meta.generatedAt.slice(0, 10))}. Dúvidas sobre o layout?
              Consulte a página de metodologia.
            </p>
          </div>
        </div>

        <div className="panel grain flex flex-col justify-between gap-4 p-6">
          <div>
            <p className="eyebrow text-[0.56rem]">Base compartilhada</p>
            <h2 className="mt-2 text-2xl leading-tight text-ink">Atualização neste navegador</h2>
            <p className="mt-3 text-[0.74rem] leading-relaxed text-mist">
              "A planilha importada fica salva neste navegador. Para atualizar outro dispositivo, importe a mesma planilha nele também."
            </p>
          </div>
          <div className="flex items-start gap-2 text-[0.64rem] leading-relaxed text-mist/70">
            <Cloud className="mt-0.5 size-3.5 shrink-0 text-steel" />
            <span>Sem login e sem serviço externo: os dados importados são armazenados localmente neste navegador.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
