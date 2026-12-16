import type { ReactNode } from "react";
import { FadeIn } from "@/components/ui-kit/Reveal";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  image,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  image?: { src: string; alt: string; position?: string };
}) {
  return (
    <FadeIn className="pt-28 pb-8 md:pt-32">
      <div className={image ? "grid gap-6 overflow-hidden rounded-3xl border border-white/10 bg-navy-800/50 p-5 md:grid-cols-[0.9fr_1.1fr] md:items-stretch md:p-6" : "flex flex-col gap-6 md:flex-row md:items-end md:justify-between"}>
        {image ? (
          <div className="relative min-h-[210px] overflow-hidden rounded-2xl border border-white/10 bg-[#07142E] md:min-h-[270px]">
            <img src={image.src} alt={image.alt} className={`absolute inset-0 size-full object-cover ${image.position ?? "object-center"}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060b18]/90 via-[#060b18]/10 to-transparent" />
            <div className="absolute bottom-5 left-5 eyebrow text-[0.56rem] text-rose">Apresentação ASTEC</div>
          </div>
        ) : null}
        <div className={image ? "flex flex-col justify-center md:px-4" : "max-w-2xl"}>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-wine-bright to-transparent" />
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <h1 className="font-display text-4xl leading-[1.02] font-medium text-ink md:text-[3.4rem]">{title}</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist md:text-[0.95rem]">{description}</p>
          {image && actions ? <div className="mt-5 flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {!image && actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </FadeIn>
  );
}
