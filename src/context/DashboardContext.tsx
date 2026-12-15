import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import embeddedData from "@/data/dataset.json";
import { buildClientMeta, buildInsights, compositeParts, type Insights } from "@/lib/analytics";
import { normalizeDataset, readWorkbookFile } from "@/lib/parseWorkbook";
import { EMPTY_FILTERS, type Crm, type Dataset, type Filters } from "@/lib/types";

const STORAGE_DATA = "astec.dataset.v1";
const STORAGE_SLA = "astec.sla.v1";

type SourceKind = "embedded" | "upload" | "linked" | "shared";

interface SourceInfo {
  kind: SourceKind;
  label: string;
  updatedAt: string;
  fileName?: string;
}

interface FileHandleLike {
  name: string;
  getFile: () => Promise<File>;
  queryPermission?: (descriptor: { mode: "read" }) => Promise<PermissionState>;
  requestPermission?: (descriptor: { mode: "read" }) => Promise<PermissionState>;
}

const FILE_HANDLE_DB = "astec-file-handle";
const FILE_HANDLE_STORE = "handles";

function openFileHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(FILE_HANDLE_DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(FILE_HANDLE_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Não foi possível abrir o armazenamento do vínculo."));
  });
}

async function storeFileHandle(handle: FileHandleLike): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openFileHandleDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(FILE_HANDLE_STORE, "readwrite");
    transaction.objectStore(FILE_HANDLE_STORE).put(handle, "active");
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Não foi possível salvar o vínculo."));
  }).finally(() => db.close());
}

async function loadFileHandle(): Promise<FileHandleLike | null> {
  if (typeof indexedDB === "undefined") return null;
  const db = await openFileHandleDb();
  return new Promise<FileHandleLike | null>((resolve, reject) => {
    const transaction = db.transaction(FILE_HANDLE_STORE, "readonly");
    const request = transaction.objectStore(FILE_HANDLE_STORE).get("active");
    request.onsuccess = () => resolve((request.result as FileHandleLike | undefined) ?? null);
    request.onerror = () => reject(request.error ?? new Error("Não foi possível restaurar o vínculo."));
    transaction.oncomplete = () => db.close();
  });
}

async function clearFileHandle(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openFileHandleDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(FILE_HANDLE_STORE, "readwrite");
    transaction.objectStore(FILE_HANDLE_STORE).delete("active");
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Não foi possível remover o vínculo."));
  }).finally(() => db.close());
}

interface DashboardValue {
  dataset: Dataset;
  insights: Insights;
  filters: Filters;
  slaDays: number;
  source: SourceInfo;
  options: {
    techs: string[];
    clients: string[];
    cities: string[];
    origins: string[];
    motives: string[];
    products: string[];
    defects: string[];
    crms: string[];
    years: string[];
  };
  activeFilters: number;
  syncSupported: boolean;
  linked: boolean;
  linkNeedsPermission: boolean;
  setFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  resetFilters: () => void;
  setSlaDays: (days: number) => void;
  importFile: (file: File) => Promise<void>;
  linkFile: () => Promise<void>;
  resumeLinkedFile: () => Promise<void>;
  unlinkFile: () => void;
  resetDataset: () => void;
}

const DashboardContext = createContext<DashboardValue | null>(null);

const baseline = normalizeDataset(embeddedData as unknown as Dataset);
const DEFAULT_FILTERS: Filters = { ...EMPTY_FILTERS, year: String(baseline.meta.year) };

function loadStoredDataset(): { dataset: Dataset; source: SourceInfo } {
  try {
    const raw = localStorage.getItem(STORAGE_DATA);
    if (raw) {
      const parsed = JSON.parse(raw) as { dataset: Dataset; source: SourceInfo };
      if (parsed?.dataset?.visits?.length) return { ...parsed, dataset: normalizeDataset(parsed.dataset) };
    }
  } catch {
    /* ignora armazenamento corrompido */
  }
  return {
    dataset: baseline,
    source: {
      kind: "embedded",
      label: "Planilha DASHBOARDGERAL.xlsx · dados embutidos",
      updatedAt: baseline.meta.generatedAt,
      fileName: baseline.meta.source,
    },
  };
}

function sortedUnique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

function expandedUnique(values: string[]): string[] {
  return sortedUnique(values.flatMap((value) => compositeParts(value)));
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(loadStoredDataset, []);
  const [dataset, setDataset] = useState<Dataset>(initial.dataset);
  const [source, setSource] = useState<SourceInfo>(initial.source);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [slaDays, setSlaDaysState] = useState<number>(() => {
    try {
      const stored = Number(localStorage.getItem(STORAGE_SLA));
      return stored > 0 ? stored : baseline.meta.slaDays || 90;
    } catch {
      return baseline.meta.slaDays || 90;
    }
  });
  const [handle, setHandle] = useState<FileHandleLike | null>(null);
  const [linkNeedsPermission, setLinkNeedsPermission] = useState(false);
  const lastModified = useRef<number>(0);

  const syncSupported = typeof window !== "undefined" && "showOpenFilePicker" in window;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DATA, JSON.stringify({ dataset, source }));
    } catch {
      /* quota cheia: mantém em memória */
    }
  }, [dataset, source]);



  const setFilter = useCallback(<K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const setSlaDays = useCallback((days: number) => {
    const safe = Math.min(365, Math.max(1, Math.round(days) || 90));
    setSlaDaysState(safe);
    try {
      localStorage.setItem(STORAGE_SLA, String(safe));
    } catch {
      /* armazenamento indisponível: mantém em memória */
    }
  }, []);

  const applyFile = useCallback(async (file: File, kind: SourceKind) => {
    const parsed = await readWorkbookFile(file);
    setDataset(normalizeDataset(parsed));
    setSource({
      kind,
      label: kind === "linked" ? `Arquivo vinculado · ${file.name}` : `Importado · ${file.name}`,
      updatedAt: new Date().toISOString(),
      fileName: file.name,
    });
    lastModified.current = file.lastModified;
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const stored = await loadFileHandle();
        if (!stored || cancelled) return;
        setHandle(stored);
        const permission = stored.queryPermission ? await stored.queryPermission({ mode: "read" }) : "granted";
        if (cancelled) return;
        if (permission !== "granted") {
          setLinkNeedsPermission(true);
          return;
        }
        const file = await stored.getFile();
        if (cancelled) return;
        await applyFile(file, "linked");
      } catch {
        if (!cancelled) setLinkNeedsPermission(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyFile]);

  const importFile = useCallback(
    async (file: File) => {
      try {
        setHandle(null);
        setLinkNeedsPermission(false);
        void clearFileHandle().catch(() => undefined);
        await applyFile(file, "upload");
        toast.success("Planilha importada", {
          description: `${file.name} · os indicadores foram recalculados.`,
        });
      } catch (error) {
        toast.error("Não foi possível ler a planilha", {
          description: error instanceof Error ? error.message : "Verifique o arquivo e tente novamente.",
        });
        throw error;
      }
    },
    [applyFile],
  );

  const linkFile = useCallback(async () => {
    const picker = (window as unknown as { showOpenFilePicker?: (options: unknown) => Promise<FileHandleLike[]> })
      .showOpenFilePicker;
    if (!picker) {
      toast.error("Seu navegador não permite vincular arquivos", {
        description: "Use a importação manual da planilha.",
      });
      return;
    }
    try {
      const [picked] = await picker({
        multiple: false,
        types: [
          {
            description: "Planilha Excel",
            accept: {
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
              "application/vnd.ms-excel.sheet.macroEnabled.12": [".xlsm"],
              "application/vnd.ms-excel": [".xls"],
            },
          },
        ],
      });
      const file = await picked.getFile();
      await applyFile(file, "linked");
      setHandle(picked);
      setLinkNeedsPermission(false);
      void storeFileHandle(picked).catch(() => undefined);
      toast.success("Planilha vinculada", {
        description: "O vínculo será restaurado neste navegador após recarregar a página, quando a permissão permanecer ativa.",
      });
    } catch (error) {
      if ((error as DOMException)?.name === "AbortError") return;
      toast.error("Falha ao vincular o arquivo", {
        description: error instanceof Error ? error.message : undefined,
      });
    }
  }, [applyFile]);

  const resumeLinkedFile = useCallback(async () => {
    if (!handle) return;
    try {
      const permission = handle.requestPermission ? await handle.requestPermission({ mode: "read" }) : "granted";
      if (permission !== "granted") {
        toast.warning("Permissão não concedida", { description: "Autorize a leitura do arquivo para reativar a sincronização." });
        return;
      }
      const file = await handle.getFile();
      await applyFile(file, "linked");
      setLinkNeedsPermission(false);
      void storeFileHandle(handle).catch(() => undefined);
      toast.success("Vínculo restaurado", { description: "O painel voltará a verificar o arquivo a cada 15 segundos." });
    } catch (error) {
      toast.error("Não foi possível restaurar o vínculo", {
        description: error instanceof Error ? error.message : "Selecione a planilha novamente.",
      });
    }
  }, [handle, applyFile]);

  const unlinkFile = useCallback(() => {
    setHandle(null);
    setLinkNeedsPermission(false);
    void clearFileHandle().catch(() => undefined);
    toast.info("Vínculo encerrado", { description: "O painel mantém os últimos dados carregados." });
  }, []);

  const resetDataset = useCallback(() => {
    setHandle(null);
    setLinkNeedsPermission(false);
    void clearFileHandle().catch(() => undefined);
    setDataset(baseline);
    setSource({
      kind: "embedded",
      label: "Planilha DASHBOARDGERAL.xlsx · dados embutidos",
      updatedAt: baseline.meta.generatedAt,
      fileName: baseline.meta.source,
    });
    try {
      localStorage.removeItem(STORAGE_DATA);
    } catch {
      /* armazenamento indisponível */
    }
    toast.success("Dados restaurados", { description: "O painel voltou para a base embutida no site." });
  }, []);

  // Sincronização automática: verifica alterações do arquivo vinculado.
  useEffect(() => {
    if (!handle || linkNeedsPermission) return;
    const interval = window.setInterval(async () => {
      try {
        const file = await handle.getFile();
        if (file.lastModified && file.lastModified !== lastModified.current) {
          await applyFile(file, "linked");
          toast.success("Planilha atualizada", { description: "Novos dados sincronizados automaticamente." });
        }
      } catch {
        /* arquivo temporariamente indisponível */
      }
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [handle, linkNeedsPermission, applyFile]);

  const insights = useMemo(() => buildInsights(dataset, filters, slaDays), [dataset, filters, slaDays]);

  const options = useMemo(
    () => ({
      techs: sortedUnique([...dataset.visits.map((v) => v.tech), ...dataset.crms.map((c) => c.tech)]),
      clients: expandedUnique([...dataset.visits.map((v) => v.client), ...dataset.crms.map((c) => c.client)]),
      cities: expandedUnique(dataset.visits.map((v) => v.city)),
      origins: ["Indústria", "Revenda", "Representante", "Não informado"],
      motives: sortedUnique(dataset.visits.map((v) => v.motive)),
      products: expandedUnique(dataset.crms.map((c) => c.product)),
      defects: expandedUnique(dataset.crms.map((c) => c.defect)),
      crms: [...new Set(dataset.crms.map((c) => c.crm).filter((crm): crm is number => crm !== null))].sort((a, b) => a - b).map(String),
      years: [...new Set([
        ...dataset.visits.map((v) => v.year ?? Number(v.date.slice(0, 4))),
        ...dataset.crms.map((c) => c.year ?? (c.opened ? Number(c.opened.slice(0, 4)) : null)),
      ].filter((year): year is number => Boolean(year)))].sort((a, b) => b - a).map(String),
    }),
    [dataset],
  );

  const activeFilters = useMemo(() => {
    let count = 0;
    if (filters.tech !== "all") count++;
    if (filters.client !== "all") count++;
    if (filters.city !== "all") count++;
    if (filters.crm !== "all") count++;
    if (filters.origin !== "all") count++;
    if (filters.motive !== "all") count++;
    if (filters.product !== "all") count++;
    if (filters.defect !== "all") count++;
    if (filters.sla !== "all") count++;
    if (filters.year !== "all") count++;
    if (filters.monthFrom !== 1 || filters.monthTo !== 12) count++;
    return count;
  }, [filters]);

  const value: DashboardValue = {
    dataset,
    insights,
    filters,
    slaDays,
    source,
    options,
    activeFilters,
    syncSupported,
    linked: Boolean(handle) && !linkNeedsPermission,
    linkNeedsPermission,
    setFilter,
    resetFilters,
    setSlaDays,
    importFile,
    linkFile,
    resumeLinkedFile,
    unlinkFile,
    resetDataset,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard(): DashboardValue {
  const context = useContext(DashboardContext);
  if (!context) throw new Error("useDashboard precisa estar dentro de DashboardProvider");
  return context;
}

/** Leitura tolerante para elementos globais que também podem ser montados isoladamente durante HMR/recuperação. */
export function useOptionalDashboard(): DashboardValue | null {
  return useContext(DashboardContext);
}

export function getSlaStatus(crm: Crm, slaDays: number): "dentro" | "fora" | "pendente" | "laboratorio" {
  if (crm.lab === "SIM") return "laboratorio";
  if (crm.days === null) return "pendente";
  return crm.days <= slaDays ? "dentro" : "fora";
}
