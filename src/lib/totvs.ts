const TOTVS_CRM_BASE = "http://idttc01:11080/totvs-menu/#/dts/crm/ticket/detail";

export function totvsCrmUrl(crm: string | number): string {
  return `${TOTVS_CRM_BASE}/${encodeURIComponent(String(crm))}`;
}
