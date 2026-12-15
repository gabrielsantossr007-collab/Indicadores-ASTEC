import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ChevronLeft, ChevronRight, Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useOptionalDashboard } from "@/context/DashboardContext";
import { isSoundEnabled, playUiSound, setSoundEnabled } from "@/lib/uiSound";

const NAV = [
  { href: "/", label: "Visão geral" },
  { href: "/visitas", label: "Visitas" },
  { href: "/reclamacoes", label: "Reclamações" },
  { href: "/desempenho", label: "SLA & ETT" },
  { href: "/equipe", label: "Equipe" },
  { href: "/metodologia", label: "Metodologia" },
];

export function SiteHeader() {
  const [location, setLocation] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const dashboard = useOptionalDashboard();
  const source = dashboard?.source;
  const linked = dashboard?.linked ?? false;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const currentTab = Math.max(0, NAV.findIndex((item) => item.href === "/" ? location === "/" : location.startsWith(item.href)));
  const goTab = (direction: -1 | 1) => {
    const next = (currentTab + direction + NAV.length) % NAV.length;
    setLocation(NAV[next].href);
    playUiSound("nav");
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled ? "border-b border-white/[0.06] bg-[#060b18]/85 backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <div className="container flex h-16 items-center justify-between gap-6">
          <div className="group flex items-center gap-3">
            <a href="https://advancetintas.com.br/" target="_blank" rel="noreferrer" aria-label="Visitar o site da Advance Tintas e Vernizes">
              <img src="/brand/advance-light.png" alt="Advance Tintas e Vernizes" className="h-8 w-auto transition-opacity duration-300 hover:opacity-80" />
            </a>
            <span className="ml-1 hidden text-[0.6rem] leading-tight tracking-[0.24em] text-mist/70 uppercase sm:block">
              ASTEC
              <span className="block text-[0.5rem] tracking-[0.18em] text-mist/40">HISTÓRICO</span>
            </span>
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active = item.href === "/" ? location === "/" : location.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-[0.78rem] font-medium transition-colors",
                    active ? "text-ink" : "text-mist hover:text-ink",
                  )}
                  onClick={() => playUiSound("nav")}
                >
                  {active ? (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.05]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                setSoundEnabled(next);
                if (next) playUiSound("success");
              }}
              className="flex size-9 items-center justify-center rounded-full border border-white/10 text-mist transition-colors hover:border-wine-bright/40 hover:text-ink"
              aria-label={soundOn ? "Silenciar efeitos sonoros" : "Ativar efeitos sonoros"}
              title={soundOn ? "Silenciar efeitos sonoros" : "Ativar efeitos sonoros"}
            >
              {soundOn ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
            </button>
            <Link
              href="/dados"
              className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[0.66rem] text-mist transition-colors hover:border-wine-bright/40 hover:text-ink sm:flex"
            >
              <span className="relative flex size-2">
                <span className={cn("absolute inline-flex size-2 rounded-full", linked ? "animate-ping bg-emerald-400/70" : "bg-emerald-400/50")} />
                <span className={cn("relative inline-flex size-2 rounded-full", linked ? "bg-emerald-300" : "bg-emerald-400/80")} />
              </span>
              {linked ? "Sincronizando" : `Base ${source?.kind === "embedded" ? "histórica" : "importada"}`}
            </Link>
            <button
              type="button"
              onClick={() => {
                playUiSound("menu");
                setOpen((value) => !value);
              }}
              className="flex size-9 items-center justify-center rounded-full border border-white/10 text-mist lg:hidden"
              aria-label="Abrir menu"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
        <motion.div className="h-px origin-left bg-gradient-to-r from-wine-bright via-rose to-steel/50" style={{ scaleX: progress }} />
      </header>

      <div className="pointer-events-none fixed inset-x-0 top-1/2 z-40 flex -translate-y-1/2 justify-between px-1 sm:hidden">
        <button type="button" onClick={() => goTab(-1)} className="pointer-events-auto flex size-8 items-center justify-center rounded-full border border-white/10 bg-[#091326]/75 text-mist/70 shadow-lg backdrop-blur-md transition-colors hover:border-wine-bright/50 hover:text-ink" aria-label={`Aba anterior: ${NAV[(currentTab - 1 + NAV.length) % NAV.length].label}`}>
          <ChevronLeft className="size-4" />
        </button>
        <button type="button" onClick={() => goTab(1)} className="pointer-events-auto flex size-8 items-center justify-center rounded-full border border-white/10 bg-[#091326]/75 text-mist/70 shadow-lg backdrop-blur-md transition-colors hover:border-wine-bright/50 hover:text-ink" aria-label={`Próxima aba: ${NAV[(currentTab + 1) % NAV.length].label}`}>
          <ChevronRight className="size-4" />
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-[#050a15]/95 backdrop-blur-xl lg:hidden"
          >
            <nav className="container flex h-full flex-col justify-center gap-2 pb-16">
              {NAV.concat({ href: "/dados", label: "Dados & sincronização" }).map((item, index) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * index }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "block border-b border-white/5 py-3 font-display text-3xl transition-colors",
                      location === item.href ? "text-rose" : "text-ink/80 hover:text-white",
                    )}
                    onClick={() => playUiSound("nav")}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
