import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { useEffect, useMemo } from "react";
import { Route, Switch, useLocation } from "wouter";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TeamPhotoProvider } from "@/context/TeamPhotoContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { playUiSound } from "@/lib/uiSound";
import ErrorBoundary from "./components/ErrorBoundary";
import Dados from "./pages/Dados";
import Desempenho from "./pages/Desempenho";
import Equipe from "./pages/Equipe";
import Home from "./pages/Home";
import Metodologia from "./pages/Metodologia";
import NotFound from "./pages/NotFound";
import Reclamacoes from "./pages/Reclamacoes";
import Visitas from "./pages/Visitas";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    if (location === "/") {
      const timer = window.setTimeout(() => playUiSound("startup"), 380);
      return () => window.clearTimeout(timer);
    }
  }, [location]);
  return null;
}

function Router() {
  const [location, setLocation] = useLocation();
  const dragControls = useDragControls();
  const routes = useMemo(() => ["/", "/visitas", "/reclamacoes", "/desempenho", "/equipe", "/metodologia"], []);
  const routeIndex = Math.max(0, routes.indexOf(location));

  const goToAdjacent = (direction: number) => {
    const nextIndex = Math.min(routes.length - 1, Math.max(0, routeIndex + direction));
    if (nextIndex === routeIndex) return;
    playUiSound("nav");
    setLocation(routes[nextIndex]);
  };

  return (
    <AnimatePresence custom={routeIndex} mode="wait" initial={false}>
      <motion.div
        key={location}
        custom={routeIndex}
        initial={{ x: routeIndex > 0 ? 42 : 0, opacity: 0, filter: "blur(4px)" }}
        animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
        exit={{ x: routeIndex > 0 ? -42 : 42, opacity: 0, filter: "blur(4px)" }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        drag="x"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.22}
        onPointerDown={(event) => {
          const edge = event.clientX <= 34 || event.clientX >= window.innerWidth - 34;
          if (edge) dragControls.start(event);
        }}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 72 || Math.abs(info.velocity.x) > 520) {
            playUiSound("fwoosh");
            goToAdjacent(info.offset.x < 0 ? 1 : -1);
          }
        }}
      >
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/visitas" component={Visitas} />
          <Route path="/reclamacoes" component={Reclamacoes} />
          <Route path="/desempenho" component={Desempenho} />
          <Route path="/equipe" component={Equipe} />
          <Route path="/metodologia" component={Metodologia} />
          <Route path="/dados" component={Dados} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <TeamPhotoProvider>
            <AppFrame />
            <Toaster theme="dark" position="bottom-right" />
          </TeamPhotoProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

function AppFrame() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <ScrollToTop />
      <SiteHeader />
      <main><Router /></main>
      <SiteFooter />
    </div>
  );
}
