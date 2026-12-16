export interface Visit {
  id: number;
  tech: string;
  date: string;
  year?: number;
  month: number;
  day: number;
  weekday: number;
  client: string;
  city: string;
  origin: "Indústria" | "Revenda" | "Representante" | "Não informado";
  motive: string;
  motiveCode: string;
  status: string;
}

export interface Crm {
  crm: number | null;
  status: string;
  lab: "SIM" | "NÃO" | "NÃO INFORMADO";
  cause: string;
  tech: string;
  client: string;
  product: string;
  defect: string;
  type: "LOJA" | "INDÚSTRIA" | "NÃO INFORMADO";
  priority: string;
  opened: string | null;
  closed: string | null;
  days: number | null;
  invalid?: boolean;
  month: number | null;
  year?: number | null;
}

export interface TeamMember {
  name: string;
  role: string;
  badge: string;
  initials: string;
  photo?: string;
  email?: string;
  linkedin?: string;
}

export interface DatasetMeta {
  year: number;
  generatedAt: string;
  source: string;
  slaDays: number;
  team: TeamMember[];
  motives: Record<string, string>;
  excluded: { acompanhante: number; pessoal: number; incompleto: number; naoVisita?: number };
}

export interface Dataset {
  meta: DatasetMeta;
  visits: Visit[];
  crms: Crm[];
}

export interface Trip {
  id: string;
  tech: string;
  client: string;
  city: string;
  origin: string;
  motive: string;
  start: string;
  end: string;
  days: number;
}

export interface Filters {
  tech: string;
  client: string;
  city: string;
  crm: string;
  origin: string;
  motive: string;
  product: string;
  defect: string;
  sla: string;
  year: string;
  monthFrom: number;
  monthTo: number;
}

export const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export const MONTHS_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export const EMPTY_FILTERS: Filters = {
  tech: "all",
  client: "all",
  city: "all",
  crm: "all",
  origin: "all",
  motive: "all",
  product: "all",
  defect: "all",
  sla: "all",
  year: "all",
  monthFrom: 1,
  monthTo: 12,
};
