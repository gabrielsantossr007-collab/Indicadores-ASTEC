import { describe, expect, it } from "vitest";
import dataset from "@/data/dataset.json";
import { buildInsights, countByComposite, groupTrips, slaStats, ettStats } from "@/lib/analytics";
import { EMPTY_FILTERS, type Dataset } from "@/lib/types";
import { normalizeDataset, splitComposite } from "@/lib/parseWorkbook";

const data = dataset as unknown as Dataset;

describe("indicadores ASTEC", () => {
  it("agrupa dias consecutivos em um único período", () => {
    const trips = groupTrips([
      { id: 1, tech: "Tiago Melo", date: "2026-03-02", month: 3, day: 2, weekday: 0, client: "FACCHINI", city: "Votuporanga - SP", origin: "Indústria", motive: "Contato Técnico", motiveCode: "B", status: "Responsável" },
      { id: 2, tech: "Tiago Melo", date: "2026-03-03", month: 3, day: 3, weekday: 1, client: "FACCHINI", city: "Votuporanga - SP", origin: "Indústria", motive: "Contato Técnico", motiveCode: "B", status: "Responsável" },
      { id: 3, tech: "Tiago Melo", date: "2026-03-04", month: 3, day: 4, weekday: 2, client: "FACCHINI", city: "Votuporanga - SP", origin: "Indústria", motive: "Contato Técnico", motiveCode: "B", status: "Responsável" },
    ]);
    expect(trips).toHaveLength(1);
    expect(trips[0].days).toBe(3);
  });

  it("mantém viagens separadas quando há intervalo", () => {
    const base = { tech: "Tiago Melo", month: 3, weekday: 0, client: "FACCHINI", city: "Votuporanga - SP", origin: "Indústria" as const, motive: "Contato Técnico", motiveCode: "B", status: "Responsável" };
    const trips = groupTrips([
      { ...base, id: 1, date: "2026-03-02", day: 2 },
      { ...base, id: 2, date: "2026-03-10", day: 10 },
    ]);
    expect(trips).toHaveLength(2);
  });

  it("calcula SLA apenas sobre CRMs de assistência", () => {
    const crms = data.crms;
    const assistance = crms.filter((c) => c.lab === "NÃO");
    const stats = slaStats(crms, 90);
    expect(stats.total).toBe(assistance.length);
    expect(stats.within + stats.out + stats.pending).toBe(assistance.length);
  });

  it("calcula ETT sobre envios ao laboratório", () => {
    const lab = data.crms.filter((c) => c.lab === "SIM");
    const stats = ettStats(data.crms);
    expect(stats.total).toBe(lab.length);
    expect(stats.proceed + stats.notProceed).toBe(lab.length);
  });

  it("produz o recorte completo de 2026", () => {
    const insights = buildInsights(data, { ...EMPTY_FILTERS, year: "2026" }, 90);
    expect(insights.visits.length).toBe(405);
    expect(insights.trips.length).toBe(212);
    expect(insights.crms.length).toBe(180);
    expect(insights.sla.rate).toBeGreaterThan(95);
    expect(insights.ett.rate).toBeCloseTo((insights.ett.proceed / insights.ett.total) * 100, 5);
  });

  it("aplica filtro por técnico em visitas e CRMs", () => {
    const insights = buildInsights(data, { ...EMPTY_FILTERS, year: "2026", tech: "Alex Martoni" }, 90);
    expect(insights.visits.every((v) => v.tech === "Alex Martoni")).toBe(true);
    expect(insights.crms.every((c) => c.tech === "Alex Martoni")).toBe(true);
    expect(insights.visits.length).toBeLessThan(409);
  });

  it("transfere Fernando Cardoso para Misael sem manter o nome antigo", () => {
    const normalized = normalizeDataset({
      ...data,
      visits: data.visits,
      crms: [{ ...data.crms[0], tech: "FERNANDO CARDOSO" }],
    });
    expect(normalized.crms[0].tech).toBe("Misael Sousa");
    expect(normalized.crms.some((crm) => crm.tech === "FERNANDO CARDOSO")).toBe(false);
  });

  it("expande itens separados por barra sem alterar o registro original", () => {
    expect(splitComposite("SAO ROQUE/MAIRINQUE/SOROCABA")).toEqual(["SAO ROQUE", "MAIRINQUE", "SOROCABA"]);
    const counts = countByComposite([{ value: "PRIMER TOTAL/PU TOTAL" }], (item) => item.value);
    expect(counts).toEqual(expect.arrayContaining([{ name: "PRIMER TOTAL", value: 1 }, { name: "PU TOTAL", value: 1 }]));
  });
});
