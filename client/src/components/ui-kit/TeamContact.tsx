import { ExternalLink, Linkedin, Mail, Route, SquareArrowOutUpRight } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TEAM } from "@/data/constants";
import { playUiSound } from "@/lib/uiSound";
import { cn } from "@/lib/utils";

interface Props {
  name: string;
  children?: ReactNode;
  className?: string;
  onVisits?: () => void;
  onCrms?: () => void;
}

export function TeamContact({ name, children, className, onVisits, onCrms }: Props) {
  const member = TEAM.find((item) => item.name === name);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [cardStyle, setCardStyle] = useState<CSSProperties>({});

  const clearCloseTimer = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };

  const updateCardPosition = () => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 288;
    const left = Math.min(Math.max(12, rect.left), Math.max(12, window.innerWidth - width - 12));
    const above = rect.top > 190;
    setCardStyle({ left, top: above ? rect.top - 10 : rect.bottom + 10, transform: above ? "translateY(-100%)" : undefined });
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!open) return;
    updateCardPosition();
    window.addEventListener("scroll", updateCardPosition, { passive: true });
    window.addEventListener("resize", updateCardPosition);
    return () => {
      window.removeEventListener("scroll", updateCardPosition);
      window.removeEventListener("resize", updateCardPosition);
    };
  }, [open]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menu]);

  if (!member) return <>{children ?? name}</>;

  return (
    <span
      ref={ref}
      className={cn("relative inline-flex min-w-0", className)}
      onMouseEnter={() => { clearCloseTimer(); updateCardPosition(); setOpen(true); }}
      onMouseLeave={scheduleClose}
      onContextMenu={(event) => {
        event.preventDefault();
        playUiSound("menu");
        setMenu(true);
      }}
    >
      <button
        type="button"
        className="max-w-full truncate text-left transition-colors hover:text-rose focus-visible:text-rose focus-visible:outline-none"
        onClick={() => {
          playUiSound("filter");
          onVisits?.();
        }}
        title={`${name} · clique para filtrar`}
      >
        {children ?? name}
      </button>

      {open ? createPortal(
        <span
          className="pointer-events-auto fixed z-[200] w-72 rounded-2xl border border-white/10 bg-[#0a1224]/[.98] p-4 text-left shadow-2xl shadow-black/40 backdrop-blur-xl"
          style={cardStyle}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleClose}
        >
          <span className="block font-display text-xl text-ink">{member.name}</span>
          <span className="mt-0.5 block text-[0.65rem] text-mist">{member.role}</span>
          <span className="mt-3 block space-y-2 border-t border-white/10 pt-3 text-[0.68rem]">
            {member.email ? (
              <a className="flex items-center gap-2 text-mist transition-colors hover:text-rose" href={`mailto:${member.email}`} onClick={() => playUiSound("tap")}>
                <Mail className="size-3.5 text-rose" /> <span className="truncate">{member.email}</span>
              </a>
            ) : null}
            {member.linkedin ? (
              <a className="flex items-center gap-2 text-mist transition-colors hover:text-steel" href={member.linkedin} target="_blank" rel="noreferrer" onClick={() => playUiSound("tap")}>
                <Linkedin className="size-3.5 text-steel" /> <span>Perfil no LinkedIn</span> <ExternalLink className="ml-auto size-3" />
              </a>
            ) : null}
          </span>
          <span className="pointer-events-none absolute -bottom-1.5 left-6 size-3 rotate-45 border-r border-b border-white/10 bg-[#0a1224]" />
        </span>,
        document.body,
      ) : null}

      {menu ? (
        <span className="absolute top-full left-0 z-[90] mt-2 min-w-48 overflow-hidden rounded-xl border border-white/10 bg-[#0a1224] p-1.5 text-[0.7rem] shadow-2xl" onClick={(event) => event.stopPropagation()}>
          <span className="block px-2.5 py-1.5 text-[0.58rem] tracking-[0.16em] text-mist/60 uppercase">Filtrar técnico</span>
          {onVisits ? (
            <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-mist hover:bg-white/5 hover:text-ink" onClick={() => { onVisits(); setMenu(false); }}>
              <Route className="size-3.5 text-rose" /> Ver visitas
            </button>
          ) : null}
          {onCrms ? (
            <button type="button" className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-mist hover:bg-white/5 hover:text-ink" onClick={() => { onCrms(); setMenu(false); }}>
              <SquareArrowOutUpRight className="size-3.5 text-steel" /> Ver CRMs
            </button>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
