import { EXCLUDED_KEYWORDS, MOTIVES, TECH_CANON } from "@/data/constants";
import type { Crm, Dataset, Visit } from "./types";

let XLSX: typeof import("@e965/xlsx") | null = null;

const ORIGIN_LABEL: Record<string, Visit["origin"]> = {
  INDUSTRIA: "Indústria",
  REVENDA: "Revenda",
  REPRESENTANTE: "Representante",
};

export class WorkbookError extends Error {}

export function clean(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/\n|\t/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Divide registros compostos sem criar linhas artificiais no histórico original. */
export function splitComposite(value: string): string[] {
  return value
    .split("/")
    .map((part) => clean(part))
    .filter(Boolean);
}

export function normKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeDataset(dataset: Dataset): Dataset {
  const normalizeTech = (tech: string) => (normKey(tech) === "FERNANDO CARDOSO" ? "Misael Sousa" : tech);
  return {
    ...dataset,
    visits: dataset.visits.map((visit) => ({ ...visit, tech: normalizeTech(visit.tech) })),
    crms: dataset.crms.map((crm) => ({ ...crm, tech: normalizeTech(crm.tech) })),
  };
}

function titleCase(name: string): string {
  const small = new Set(["de", "da", "do", "dos", "das", "e"]);
  return name
    .toLowerCase()
    .split(" ")
    .map((word, index) => (index > 0 && small.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}

function personName(name: string): string {
  return name
    .toLowerCase()
    .split(" ")
    .map((word) => (word.length <= 3 ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}

function cityName(raw: string): string {
  let text = clean(raw).toUpperCase().replace(/\s*-\s*/g, " - ");
  text = text.replace(/^SAO /, "SÃO ");
  const [cityPart, uf = ""] = text.split(" - ");
  const city = titleCase(cityPart).replace(/\bJose\b/g, "José").replace(/^Sao\b/, "São");
  return uf ? `${city} - ${uf}` : city;
}

function techName(raw: unknown): string {
  const value = clean(raw).toUpperCase();
  return TECH_CANON[value] ?? personName(clean(raw));
}

function numericPart(value: unknown): number | null {
  const parsed = Number(clean(value));
  return Number.isFinite(parsed) ? parsed : null;
}

function buildDate(year: number, month: number, day: number): Date | null {
  if (year < 100) year += year >= 70 ? 1900 : 2000;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/** Lê datas Excel e datas textuais, inclusive as variações encontradas na BASE_GERAL. */
function toDate(value: unknown, expected?: { year?: number | null; month?: number | null; day?: number | null }): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === "number") {
    const parsed = XLSX?.SSF.parse_date_code(value);
    if (parsed) return new Date(parsed.y, parsed.m - 1, parsed.d);
  }
  if (typeof value === "string") {
    const text = clean(value).split(/[T ]/)[0];
    const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) return buildDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));

    const parts = text.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})$/);
    if (parts) {
      const first = Number(parts[1]);
      const second = Number(parts[2]);
      const year = Number(parts[3]);
      const candidates = [
        buildDate(year, first, second),
        buildDate(year, second, first),
      ].filter((date): date is Date => Boolean(date));
      const expectedMonth = expected?.month ?? null;
      const expectedDay = expected?.day ?? null;
      const expectedYear = expected?.year ?? null;
      return (
        candidates.find(
          (date) =>
            (!expectedYear || date.getFullYear() === expectedYear) &&
            (!expectedMonth || date.getMonth() + 1 === expectedMonth) &&
            (!expectedDay || date.getDate() === expectedDay),
        ) ?? candidates[0] ?? null
      );
    }
  }
  return null;
}

function iso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function sheetRows(workbook: { Sheets: Record<string, unknown> }, name: string): unknown[][] {
  const sheet = workbook.Sheets[name];
  if (!sheet) throw new WorkbookError(`A aba "${name}" não foi encontrada na planilha.`);
  if (!XLSX) throw new WorkbookError("Biblioteca de planilhas não carregada.");
  return XLSX.utils.sheet_to_json<unknown[]>(sheet as never, { header: 1, raw: true, defval: null });
}

function headerIndex(rows: unknown[][], names: string[]): number {
  const header = rows[0]?.map((cell) => normKey(clean(cell))) ?? [];
  for (const name of names) {
    const index = header.indexOf(normKey(name));
    if (index >= 0) return index;
  }
  return -1;
}

export async function parseWorkbook(buffer: ArrayBuffer, fileName: string): Promise<Dataset> {
  XLSX = await import("@e965/xlsx");
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });

  const visitRows = sheetRows(workbook as never, "BASE_GERAL");
  const crmRows = sheetRows(workbook as never, "BASE_CRM");

  const clients = new Map<string, string>();
  const nonVisitClients = new Set<string>();
  const cities = new Map<string, string>();
  const products = new Map<string, string>();
  if (workbook.Sheets["DICIONARIO"]) {
    for (const row of sheetRows(workbook as never, "DICIONARIO").slice(1)) {
      const rawClient = clean(row[0]);
      const stdClient = clean(row[1]);
      const clientType = normKey(clean(row[2]));
      if (rawClient && stdClient) {
        clients.set(normKey(rawClient), stdClient.toUpperCase());
        clients.set(normKey(stdClient), stdClient.toUpperCase());
        if (clientType === "NV") {
          nonVisitClients.add(normKey(rawClient));
          nonVisitClients.add(normKey(stdClient));
        }
      }
      const rawCity = clean(row[3]);
      const stdCity = clean(row[4]);
      if (rawCity && stdCity) cities.set(normKey(rawCity), cityName(stdCity));
      const rawProduct = clean(row[6]);
      const stdProduct = clean(row[7]);
      if (rawProduct && stdProduct) products.set(normKey(rawProduct), stdProduct.toUpperCase());
    }
  }

  const visits: Visit[] = [];
  const excluded = { acompanhante: 0, pessoal: 0, incompleto: 0, naoVisita: 0 };

  for (const row of visitRows.slice(1)) {
    const status = clean(row[9]);
    const rawClient = clean(row[6]);
    const date = toDate(row[2], {
      year: numericPart(row[1]),
      month: numericPart(row[3]),
      day: numericPart(row[5]),
    });
    if (!date || !rawClient) {
      excluded.incompleto += 1;
      continue;
    }
    if (status.toLowerCase() === "acompanhante") {
      excluded.acompanhante += 1;
      continue;
    }
    if (EXCLUDED_KEYWORDS.some((word) => normKey(rawClient).includes(word))) {
      excluded.pessoal += 1;
      continue;
    }
    const normalizedClients = splitComposite(rawClient)
      .filter((client) => !nonVisitClients.has(normKey(client)))
      .map((client) => clients.get(normKey(client)) ?? client.toUpperCase());
    if (!normalizedClients.length) {
      excluded.naoVisita += 1;
      continue;
    }
    const code = clean(row[10]).toUpperCase();
    const originKey = normKey(clean(row[8]));
    const rawCity = clean(row[11]);
    visits.push({
      id: visits.length + 1,
      tech: techName(row[0]),
      date: iso(date),
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      weekday: (date.getDay() + 6) % 7,
      client: normalizedClients.join("/"),
      city: (cities.get(normKey(rawCity)) ?? cityName(rawCity)) || "Não informado",
      origin: ORIGIN_LABEL[originKey] ?? "Não informado",
      motive: MOTIVES[code] ?? "Não informado",
      motiveCode: MOTIVES[code] ? code : "",
      status: status || "Responsável",
    });
  }

  const crms: Crm[] = [];
  for (const row of crmRows.slice(1)) {
    const opened = toDate(row[10]);
    const closed = toDate(row[11]);
    const rawDays = opened && closed ? Math.round((closed.getTime() - opened.getTime()) / 86_400_000) : null;
    const invalid = rawDays !== null && rawDays < 0;
    const days = invalid ? null : rawDays;
    const labRaw = clean(row[2]).toUpperCase();
    const typeKey = normKey(clean(row[8]));
    const rawProduct = clean(row[6]).toUpperCase();
    const rawClient = clean(row[5]).toUpperCase();
    crms.push({
      crm: Number(clean(row[0])) || null,
      status: clean(row[1]).toUpperCase() || "NÃO INFORMADO",
      lab: labRaw === "SIM" ? "SIM" : labRaw === "NÃO" ? "NÃO" : "NÃO INFORMADO",
      cause: clean(row[3]).toUpperCase() || "NÃO INFORMADO",
      tech: techName(row[4]),
      client: clients.get(normKey(rawClient)) ?? rawClient,
      product: (products.get(normKey(rawProduct)) ?? rawProduct) || "NÃO INFORMADO",
      defect: clean(row[7]).toUpperCase() || "NÃO INFORMADO",
      type: typeKey === "INDUSTRIA" ? "INDÚSTRIA" : typeKey === "LOJA" ? "LOJA" : "NÃO INFORMADO",
      priority: clean(row[9]).split(" - ")[0].toUpperCase() || "NÃO INFORMADA",
      opened: opened ? iso(opened) : null,
      closed: closed ? iso(closed) : null,
      days,
      invalid,
      month: opened ? opened.getMonth() + 1 : null,
      year: opened ? opened.getFullYear() : null,
    });
  }

  if (!visits.length && !crms.length) {
    throw new WorkbookError(
      "Nenhum registro válido foi encontrado. Verifique se as abas BASE_GERAL e BASE_CRM estão no formato esperado.",
    );
  }

  return {
    meta: {
      year: Math.max(...visits.map((visit) => visit.year ?? Number(visit.date.slice(0, 4))), 2026),
      generatedAt: new Date().toISOString(),
      source: fileName,
      slaDays: 90,
      team: [],
      motives: MOTIVES,
      excluded,
    },
    visits,
    crms,
  };
}

export async function readWorkbookFile(file: File): Promise<Dataset> {
  const buffer = await file.arrayBuffer();
  return parseWorkbook(buffer, file.name);
}
