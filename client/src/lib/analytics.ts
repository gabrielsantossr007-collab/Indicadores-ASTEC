import { splitComposite } from "./parseWorkbook";
import type { Crm, Dataset, Filters, Trip, Visit } from "./types";

export function compositeParts(value: string): string[] {
  const parts = splitComposite(value);
  return parts.length ? parts : ["Não informado"];
}

function includesComposite(value: string, selected: string): boolean {
  return selected === "all" || compositeParts(value).some((part) => part === selected);
}

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function formatShort(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

const dayMs = 86_400_000;

function diffDays(a: string, b: string): number {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / dayMs);
}

function onlyWeekendBetween(a: string, b: string): boolean {
  const start = parseDate(a);
  const end = parseDate(b);
  const cursor = new Date(start.getTime() + dayMs);
  while (cursor < end) {
    const wd = cursor.getDay();
    if (wd !== 0 && wd !== 6) return false;
    cursor.setDate(cursor.getDate() + 1);
  }
  return true;
}

/** Agrupa dias consecutivos no mesmo cliente/técnico em uma única viagem. */
export function groupTrips(visits: Visit[]): Trip[] {
  const groups = new Map<string, Visit[]>();
  for (const visit of visits) {
    const key = `${visit.tech}|${visit.client}`;
    const list = groups.get(key) ?? [];
    list.push(visit);
    groups.set(key, list);
  }

  const trips: Trip[] = [];
  for (const [key, list] of groups) {
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
    let current: Visit[] = [];
    const flush = () => {
      if (!current.length) return;
      const first = current[0];
      const last = current[current.length - 1];
      const counts = new Map<string, number>();
      current.forEach((v) => counts.set(v.motive, (counts.get(v.motive) ?? 0) + 1));
      const motive = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
      trips.push({
        id: `${key}|${first.date}`,
        tech: first.tech,
        client: first.client,
        city: first.city,
        origin: first.origin,
        motive,
        start: first.date,
        end: last.date,
        days: current.length,
      });
      current = [];
    };

    for (const visit of sorted) {
      if (!current.length) {
        current.push(visit);
        continue;
      }
      const previous = current[current.length - 1];
      const gap = diffDays(previous.date, visit.date);
      const continuous = gap === 1 || (gap > 1 && gap <= 4 && onlyWeekendBetween(previous.date, visit.date));
      if (continuous) current.push(visit);
      else {
        flush();
        current.push(visit);
      }
    }
    flush();
  }
  return trips.sort((a, b) => b.start.localeCompare(a.start));
}

export interface ClientMeta {
  city: string;
  origin: string;
}

export function buildClientMeta(visits: Visit[]): Map<string, ClientMeta> {
  const cities = new Map<string, Map<string, number>>();
  const origins = new Map<string, Map<string, number>>();
  for (const v of visits) {
    for (const client of compositeParts(v.client)) {
      if (!cities.has(client)) cities.set(client, new Map());
      const c = cities.get(client)!;
      for (const city of compositeParts(v.city)) c.set(city, (c.get(city) ?? 0) + 1);
      if (!origins.has(client)) origins.set(client, new Map());
      const o = origins.get(client)!;
      o.set(v.origin, (o.get(v.origin) ?? 0) + 1);
    }
  }
  const meta = new Map<string, ClientMeta>();
  for (const [client, map] of cities) {
    const city = [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name)
      .join("/");
    const origin = [...(origins.get(client)?.entries() ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Não informado";
    meta.set(client, { city, origin });
  }
  return meta;
}

export function filterVisits(visits: Visit[], f: Filters): Visit[] {
  return visits.filter(
    (v) =>
      (f.tech === "all" || v.tech === f.tech) &&
      (f.year === "all" || (v.year ?? Number(v.date.slice(0, 4))) === Number(f.year)) &&
      includesComposite(v.client, f.client) &&
      includesComposite(v.city, f.city) &&
      (f.origin === "all" || v.origin === f.origin) &&
      (f.motive === "all" || v.motive === f.motive) &&
      v.month >= f.monthFrom &&
      v.month <= f.monthTo,
  );
}

const CRM_TYPE_BY_ORIGIN: Record<string, string> = {
  Indústria: "INDÚSTRIA",
  Revenda: "LOJA",
  "Não informado": "NÃO INFORMADO",
};

export function filterCrms(
  crms: Crm[],
  f: Filters,
  clientMeta: Map<string, ClientMeta>,
  slaDays: number,
): Crm[] {
  return crms.filter((c) => {
    const meta = clientMeta.get(c.client);
    const city = meta?.city ?? "Não informado";
    const origin = meta?.origin ?? "Não informado";
    return (
      (f.tech === "all" || c.tech === f.tech) &&
      (f.crm === "all" || String(c.crm ?? "") === f.crm) &&
      (f.year === "all" || (c.year ?? (c.opened ? Number(c.opened.slice(0, 4)) : null)) === Number(f.year)) &&
      includesComposite(c.client, f.client) &&
      (f.city === "all" || includesComposite(city, f.city)) &&
      (f.origin === "all" || CRM_TYPE_BY_ORIGIN[f.origin] === c.type) &&
      (f.product === "all" || includesComposite(c.product, f.product)) &&
      (f.defect === "all" || includesComposite(c.defect, f.defect)) &&
      (f.sla === "all" ||
        (f.sla === "laboratorio"
          ? c.lab === "SIM"
          : f.sla === "pendente"
            ? c.lab !== "SIM" && c.days === null
            : c.lab === "NÃO" && c.days !== null && (f.sla === "dentro" ? c.days <= slaDays : c.days > slaDays))) &&
      (f.monthFrom === 1 && f.monthTo === 12 ? true : c.month !== null && c.month >= f.monthFrom && c.month <= f.monthTo)
    );
  });
}

export function countBy<T>(items: T[], selector: (item: T) => string): { name: string; value: number }[] {
  const map = new Map<string, number>();
  for (const item of items) {
    const key = selector(item) || "Não informado";
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => Number(isNotInformed(a.name)) - Number(isNotInformed(b.name)) || b.value - a.value);
}

export function countByComposite<T>(items: T[], selector: (item: T) => string): { name: string; value: number }[] {
  const map = new Map<string, number>();
  for (const item of items) {
    for (const key of compositeParts(selector(item))) map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => Number(isNotInformed(a.name)) - Number(isNotInformed(b.name)) || b.value - a.value);
}

function isNotInformed(value: string): boolean {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase() === "nao informado";
}

export function monthlySeries(visits: Visit[], trips: Trip[]) {
  const days = Array.from({ length: 12 }, () => 0);
  const tripsByMonth = Array.from({ length: 12 }, () => 0);
  const visitsByMonth = Array.from({ length: 12 }, () => 0);
  visits.forEach((v) => {
    days[v.month - 1] += 1;
    visitsByMonth[v.month - 1] += 1;
  });
  trips.forEach((t) => {
    tripsByMonth[parseDate(t.start).getMonth()] += 1;
  });
  return { days, trips: tripsByMonth, visits: visitsByMonth };
}

export interface SlaStats {
  total: number;
  closed: number;
  within: number;
  out: number;
  pending: number;
  invalid: number;
  rate: number | null;
  averageDays: number;
  byMonth: { month: number; rate: number | null; within: number; closed: number }[];
  outList: Crm[];
}

export function slaStats(crms: Crm[], slaDays: number): SlaStats {
  const assistance = crms.filter((c) => c.lab === "NÃO");
  const closed = assistance.filter((c) => c.days !== null);
  const within = closed.filter((c) => (c.days as number) <= slaDays).length;
  const out = closed.length - within;
  const byMonth = Array.from({ length: 12 }, (_, index) => {
    const monthClosed = closed.filter((c) => c.month === index + 1);
    const monthWithin = monthClosed.filter((c) => (c.days as number) <= slaDays).length;
    return {
      month: index + 1,
      within: monthWithin,
      closed: monthClosed.length,
      rate: monthClosed.length ? (monthWithin / monthClosed.length) * 100 : null,
    };
  });
  const totalDays = closed.reduce((sum, c) => sum + (c.days as number), 0);
  return {
    total: assistance.length,
    closed: closed.length,
    within,
    out,
    pending: assistance.length - closed.length,
    invalid: assistance.filter((c) => c.invalid).length,
    rate: closed.length ? (within / closed.length) * 100 : null,
    averageDays: closed.length ? totalDays / closed.length : 0,
    byMonth,
    outList: closed
      .filter((c) => (c.days as number) > slaDays)
      .sort((a, b) => (b.days as number) - (a.days as number)),
  };
}

export interface EttStats {
  total: number;
  proceed: number;
  notProceed: number;
  rate: number | null;
  byMonth: { month: number; rate: number | null; proceed: number; total: number }[];
  failures: Crm[];
}

export function ettStats(crms: Crm[]): EttStats {
  const lab = crms.filter((c) => c.lab === "SIM");
  const proceed = lab.filter((c) => c.cause.startsWith("PROCEDE")).length;
  const notProceed = lab.length - proceed;
  const byMonth = Array.from({ length: 12 }, (_, index) => {
    const monthLab = lab.filter((c) => c.month === index + 1);
    const monthProceed = monthLab.filter((c) => c.cause.startsWith("PROCEDE")).length;
    return {
      month: index + 1,
      proceed: monthProceed,
      total: monthLab.length,
      rate: monthLab.length ? (monthProceed / monthLab.length) * 100 : null,
    };
  });
  return {
    total: lab.length,
    proceed,
    notProceed,
    rate: lab.length ? (proceed / lab.length) * 100 : null,
    byMonth,
    failures: lab.filter((c) => !c.cause.startsWith("PROCEDE")),
  };
}

export interface TeamStats {
  name: string;
  visits: number;
  days: number;
  clients: number;
  crms: number;
  lab: number;
  slaRate: number | null;
  slaTotal: number;
}

export function teamStats(visits: Visit[], trips: Trip[], crms: Crm[], slaDays: number): TeamStats[] {
  const names = new Set<string>([...visits.map((v) => v.tech), ...crms.map((c) => c.tech)]);
  return [...names].map((name) => {
    const techVisits = visits.filter((v) => v.tech === name);
    const techTrips = trips.filter((t) => t.tech === name);
    const techCrms = crms.filter((c) => c.tech === name);
    const assistance = techCrms.filter((c) => c.lab === "NÃO" && c.days !== null);
    const within = assistance.filter((c) => (c.days as number) <= slaDays).length;
    return {
      name,
      visits: techTrips.length,
      days: techVisits.length,
      clients: new Set(techVisits.flatMap((v) => compositeParts(v.client))).size,
      crms: techCrms.length,
      lab: techCrms.filter((c) => c.lab === "SIM").length,
      slaRate: assistance.length ? (within / assistance.length) * 100 : null,
      slaTotal: assistance.length,
    };
  });
}

export function dailyHeatmap(visits: Visit[], year: number) {
  const counts = new Map<string, number>();
  visits.forEach((v) => counts.set(v.date, (counts.get(v.date) ?? 0) + 1));
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  const cells: { date: string; count: number; weekday: number; week: number; month: number }[] = [];
  const firstWeekday = (start.getDay() + 6) % 7;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const weekday = (d.getDay() + 6) % 7;
    const offset = Math.round((d.getTime() - start.getTime()) / dayMs);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    cells.push({
      date: iso,
      count: counts.get(iso) ?? 0,
      weekday,
      week: Math.floor((offset + firstWeekday) / 7),
      month: d.getMonth(),
    });
  }
  const max = Math.max(1, ...cells.map((c) => c.count));
  return { cells, max };
}

export function crossMatrix(crms: Crm[], rowKey: (c: Crm) => string, colKey: (c: Crm) => string, rows = 8, cols = 7) {
  const rowCounts = countByComposite(crms, rowKey);
  const colCounts = countByComposite(crms, colKey);
  const topRows = rowCounts.slice(0, rows).map((r) => r.name);
  const topCols = colCounts.slice(0, cols).map((c) => c.name);
  const matrix = topRows.map((row) =>
    topCols.map((col) =>
      crms.reduce(
        (total, c) => total + (compositeParts(rowKey(c)).includes(row) && compositeParts(colKey(c)).includes(col) ? 1 : 0),
        0,
      ),
    ),
  );
  const max = Math.max(1, ...matrix.flat());
  return { rows: topRows, cols: topCols, matrix, max };
}

export function buildInsights(data: Dataset, filters: Filters, slaDays: number) {
  const clientMeta = buildClientMeta(data.visits);
  const visits = filterVisits(data.visits, filters);
  const crms = filterCrms(data.crms, filters, clientMeta, slaDays);
  const trips = groupTrips(visits);
  const sla = slaStats(crms, slaDays);
  const ett = ettStats(crms);
  return {
    visits,
    crms,
    trips,
    sla,
    ett,
    clientMeta,
    monthly: monthlySeries(visits, trips),
    topClients: countByComposite(trips, (t) => t.client),
    topClientDays: countByComposite(visits, (v) => v.client),
    topCities: countByComposite(visits, (v) => v.city),
    byOrigin: countBy(visits, (v) => v.origin),
    byMotive: countBy(visits, (v) => v.motive),
    byTech: countBy(trips, (t) => t.tech),
    daysByTech: countBy(visits, (v) => v.tech),
    products: countByComposite(crms, (c) => c.product),
    defects: countByComposite(crms, (c) => c.defect),
    byType: countBy(crms, (c) => c.type),
    clientsComplaints: countByComposite(crms, (c) => c.client),
    techs: teamStats(visits, trips, crms, slaDays),
    heatmap: dailyHeatmap(visits, data.meta.year),
    matrix: crossMatrix(crms, (c) => c.product, (c) => c.defect),
  };
}

export type Insights = ReturnType<typeof buildInsights>;
