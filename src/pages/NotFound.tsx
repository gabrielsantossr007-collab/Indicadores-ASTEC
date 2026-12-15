import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { Link } from "wouter";

// O host responde a este caminho com HTTP 404 e ainda entrega o app.
const NOT_FOUND_PATH = "/404";

export default function NotFound() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);

    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }

    return () => robots.remove();
  }, []);

  return (
    <div className="container flex min-h-[80vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">Página não encontrada</p>
      <p className="mt-6 font-display text-[7rem] leading-none text-white/10">404</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Este indicador não existe</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
        O endereço acessado não corresponde a nenhum painel do site. Volte à visão geral para continuar a leitura dos
        indicadores históricos.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center gap-2 rounded-full bg-wine-bright px-5 text-[0.78rem] font-semibold text-white transition-transform hover:scale-[1.02]"
      >
        <ArrowLeft className="size-4" /> Voltar ao painel
      </Link>
    </div>
  );
}
