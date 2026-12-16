import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useDashboard } from "@/context/DashboardContext";
import { CountUp } from "@/components/ui-kit/CountUp";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { insights, dataset, slaDays } = useDashboard();
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [intro, setIntro] = useState(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("astec.intro") !== "done";
  });

  useEffect(() => {
    if (!intro) return;
    const timer = window.setTimeout(() => {
      setIntro(false);
      sessionStorage.setItem("astec.intro", "done");
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [intro]);

  const closeIntro = () => {
    setIntro(false);
    sessionStorage.setItem("astec.intro", "done");
  };

  return (
    <section ref={heroRef} className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pt-24 pb-14">
      {/* fundo */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(214,222,240,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(214,222,240,0.06) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "radial-gradient(ellipse at 50% 40%, black 0%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 40%, black 0%, transparent 72%)",
          }}
        />
        <div className="absolute top-1/4 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-wine/25 blur-[130px]" />
        <div className="absolute -right-40 bottom-0 h-[380px] w-[380px] rounded-full bg-steel/10 blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#060b18] to-transparent" />
      </div>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#060b18]/95 via-[#060b18]/75 to-[#060b18]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060b18] via-transparent to-[#060b18]/45" />
      </div>

      <div className="container relative z-10">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease }}
          className="flex items-center justify-center gap-3"
        >
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-wine-bright/70" />
          <span className="eyebrow text-center text-[0.6rem] text-mist/80 md:text-[0.66rem]">
            Advance Tintas e Vernizes
          </span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-wine-bright/70" />
        </motion.div>

        <div className="mt-10 flex items-center justify-center md:mt-12">
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.94, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.2, delay: 0.45, ease }}
            className="logo-sweep relative"
          >
            <img
              src="/brand/advance-light.png"
              alt="Advance Tintas e Vernizes"
              className="h-[5rem] w-auto drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)] md:h-28 lg:w-[28rem] lg:h-auto xl:w-[32rem]"
            />
          </motion.div>
        </div>

        <div className="mx-auto mt-12 max-w-3xl text-center md:mt-14">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.65, ease }}
            className="font-display text-[2.2rem] leading-[0.98] font-medium text-ink sm:text-6xl lg:text-[4.4rem]"
          >
            Indicadores da
            <span className="block italic text-transparent bg-clip-text bg-gradient-to-r from-[#f3d9dd] via-rose to-[#c88795]">
              Assistência Técnica
            </span>
          </motion.h1>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease }}
            className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-mist md:text-base"
          >
            Visitas, reclamações, SLA e ETT da assistência técnica em {dataset.meta.year}, com filtros por técnico, cliente,
            cidade, produto e defeito.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1, ease }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <a
              href="#painel"
              className="group relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-full bg-wine-bright px-6 text-[0.8rem] font-semibold text-white shadow-[0_18px_40px_-18px_rgba(178,58,78,0.9)] transition-transform hover:scale-[1.02]"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              Explorar o painel
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
            </a>
            <Link
              href="/metodologia"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/12 bg-white/[0.02] px-6 text-[0.8rem] font-medium text-mist transition-colors hover:border-white/25 hover:text-ink"
            >
              Como os indicadores são calculados
              <ArrowUpRight className="size-3.5" />
            </Link>
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.15, ease }}
          className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] md:grid-cols-4"
        >
          {[
            { label: "Períodos de visita", value: insights.trips.length, hint: "viagens realizadas" },
            { label: "Dias em campo", value: insights.visits.length, hint: "atendimentos registrados" },
            { label: "SLA da assistência", value: insights.sla.rate, decimals: 1, suffix: "%", hint: `${slaDays} dias de prazo` },
            { label: "ETT laboratório", value: insights.ett.rate, decimals: 1, suffix: "%", hint: "índices procedentes" },
          ].map((item) => (
            <div key={item.label} className="bg-[#070d1c]/90 px-5 py-5 text-center backdrop-blur">
              <p className="num text-2xl font-semibold text-ink md:text-[1.7rem]">
                {item.value === null ? "—" : <CountUp value={item.value} decimals={item.decimals ?? 0} suffix={item.suffix ?? ""} />}
              </p>
              <p className="mt-1 text-[0.58rem] tracking-[0.16em] text-mist/70 uppercase">{item.label}</p>
              <p className="mt-1 text-[0.6rem] text-mist/40">{item.hint}</p>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.a
        href="#painel"
        aria-label="Rolar para o painel"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-mist/60 md:flex"
      >
        <span className="text-[0.55rem] tracking-[0.3em] uppercase">Painel</span>
        <span className="flex h-9 w-5 items-start justify-center rounded-full border border-white/20 p-1">
          <motion.span
            className="h-1.5 w-1.5 rounded-full bg-rose"
            animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.a>

      <AnimatePresence>
        {intro ? (
          <motion.div
            role="button"
            tabIndex={0}
            onClick={closeIntro}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") closeIntro();
            }}
            aria-label="Pular apresentação"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.7, ease } }}
            className="fixed inset-0 z-[90] flex cursor-pointer flex-col items-center justify-center bg-[#040812]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease }}
              className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10"
            >
              <img src="/brand/advance-light.png" alt="Advance Tintas e Vernizes" className="h-20 w-auto md:w-[24rem] md:h-auto lg:w-[28rem]" />
            </motion.div>
            <div className="mt-12 h-px w-40 overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-wine-bright to-rose"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2, ease: "easeInOut" }}
              />
            </div>
            <p className="mt-5 text-[0.55rem] tracking-[0.35em] text-mist/50 uppercase">Indicadores ASTEC · histórico completo</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
