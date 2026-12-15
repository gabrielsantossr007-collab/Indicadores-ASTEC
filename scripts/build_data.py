"""Gera client/src/data/dataset.json a partir da planilha ASTEC.

Uso: python scripts/build_data.py "DASHBOARD GERAL.xlsm"
Dependência: pip install openpyxl
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "client/src/data/dataset.json"
MOTIVES = {
    "A": "Contato Comercial",
    "B": "Contato Técnico",
    "C": "Problema com Produto",
    "D": "Problema de Aplicação",
    "E": "Cursos/Palestras/Eventos",
}
EXCLUDED_KEYWORDS = [
    "MEDICO", "MÉDICO", "EXAME", "LEVAR CARRO", "DENTISTA", "FARMACIA",
    "FARMÁCIA", "BANCO", "CASA", "FOLGA", "FERIAS", "FÉRIAS", "FERIADO",
    "PARTICULAR", "PESSOAL",
]
TECH_CANON = {
    "ALESSANDRO CITA": "Alessandro Cita",
    "ALEX MARTONI": "Alex Martoni",
    "TIAGO MELO": "Tiago Melo",
    "TIAGO DE MELO": "Tiago Melo",
    "MISAEL SOUSA": "Misael Sousa",
    "MISAEL MENEZES DE SOUSA": "Misael Sousa",
    "FERNANDO CARDOSO": "Misael Sousa",
    "CAMILO FERREIRA": "Camilo Ferreira",
    "FILIPE ANHAIA": "Filipe Anhaia",
    "WESLEY GOMES": "Wesley Gomes",
}
TEAM = [
    {"name": "Alessandro Cita", "role": "Coordenador Técnico e Comercial", "badge": "Inspetor de Pintura Nível 2", "initials": "AC"},
    {"name": "Alex Martoni", "role": "Técnico de Assistência", "badge": "Inspetor de Pintura Nível 1", "initials": "AM"},
    {"name": "Tiago Melo", "role": "Técnico de Assistência", "badge": "Equipe ASTEC", "initials": "TM"},
    {"name": "Misael Sousa", "role": "Técnico de Assistência", "badge": "Equipe ASTEC", "initials": "MS"},
    {"name": "Camilo Ferreira", "role": "Técnico de Assistência", "badge": "Equipe ASTEC", "initials": "CF"},
]


def clean(value: object) -> str:
    if value is None:
        return ""
    return re.sub(r"\s+", " ", str(value).replace("\n", " ").replace("\t", " ")).strip()


def norm(value: object) -> str:
    text = unicodedata.normalize("NFKD", clean(value))
    text = "".join(char for char in text if not unicodedata.combining(char))
    return re.sub(r"\s+", " ", re.sub(r"[^A-Za-z0-9 ]", "", text.upper())).strip()


def title_case(name: str) -> str:
    small = {"de", "da", "do", "dos", "das", "e"}
    return " ".join(word if index > 0 and word in small else word[:1].upper() + word[1:] for index, word in enumerate(name.lower().split()))


def city_name(raw: object) -> str:
    text = re.sub(r"\s*-\s*", " - ", clean(raw).upper())
    text = re.sub(r"^SAO ", "SÃO ", text)
    parts = text.split(" - ")
    city = title_case(parts[0]).replace("Jose", "José").replace("Sao", "São")
    return city + (" - " + parts[1] if len(parts) > 1 and parts[1] else "")


def tech_name(raw: object) -> str:
    value = clean(raw).upper()
    if value in TECH_CANON:
        return TECH_CANON[value]
    return " ".join(word.upper() if len(word) <= 3 else word[:1].upper() + word[1:].lower() for word in clean(raw).split())


def as_date(value: object, expected: dict | None = None) -> date | None:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if isinstance(value, (int, float)):
        return (datetime(1899, 12, 30) + timedelta(days=value)).date()
    if isinstance(value, str):
        text = clean(value).split("T")[0].split(" ")[0]
        for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y", "%d-%m-%Y", "%m-%d-%Y", "%d/%m/%y", "%m/%d/%y"):
            try:
                parsed = datetime.strptime(text, fmt).date()
                if expected:
                    if expected.get("year") and parsed.year != expected["year"]: continue
                    if expected.get("month") and parsed.month != expected["month"]: continue
                    if expected.get("day") and parsed.day != expected["day"]: continue
                return parsed
            except ValueError:
                pass
    return None


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit('Informe o caminho da planilha. Ex.: python scripts/build_data.py "DASHBOARD GERAL.xlsm"')
    workbook_path = Path(sys.argv[1]).expanduser().resolve()
    if not workbook_path.is_file():
        raise SystemExit(f"Arquivo não encontrado: {workbook_path}")
    workbook = openpyxl.load_workbook(workbook_path, data_only=True, read_only=True)
    for sheet in ("BASE_GERAL", "BASE_CRM"):
        if sheet not in workbook.sheetnames:
            raise SystemExit(f'A planilha não contém a aba obrigatória "{sheet}".')

    clients: dict[str, str] = {}
    non_visit_clients: set[str] = set()
    cities: dict[str, str] = {}
    products: dict[str, str] = {}
    if "DICIONARIO" in workbook.sheetnames:
        for row in workbook["DICIONARIO"].iter_rows(min_row=2, values_only=True):
            raw_client, std_client, client_type = row[0], row[1], row[2]
            if clean(raw_client) and clean(std_client):
                clients[norm(raw_client)] = clean(std_client).upper()
                clients[norm(std_client)] = clean(std_client).upper()
                if norm(client_type) == "NV":
                    non_visit_clients.update((norm(raw_client), norm(std_client)))
            if clean(row[3]) and clean(row[4]):
                cities[norm(row[3])] = city_name(row[4])
            if clean(row[6]) and clean(row[7]):
                products[norm(row[6])] = clean(row[7]).upper()

    excluded = {"acompanhante": 0, "pessoal": 0, "incompleto": 0, "naoVisita": 0}
    visits = []
    for row in workbook["BASE_GERAL"].iter_rows(min_row=2, values_only=True):
        status, raw_client = clean(row[9]), clean(row[6])
        visit_date = as_date(row[2], {"year": row[1], "month": row[3], "day": row[5]})
        if not visit_date or not raw_client:
            excluded["incompleto"] += 1
            continue
        if status.lower() == "acompanhante":
            excluded["acompanhante"] += 1
            continue
        if any(norm(word) in norm(raw_client) for word in EXCLUDED_KEYWORDS):
            excluded["pessoal"] += 1
            continue
        normalized_clients = [part for part in (clean(value) for value in raw_client.split("/")) if part and norm(part) not in non_visit_clients]
        normalized_clients = [clients.get(norm(client), client.upper()) for client in normalized_clients]
        if not normalized_clients:
            excluded["naoVisita"] += 1
            continue
        code = clean(row[10]).upper()
        origin = norm(row[8])
        raw_city = clean(row[11])
        visits.append({
            "id": len(visits) + 1,
            "tech": tech_name(row[0]),
            "date": visit_date.isoformat(),
            "year": visit_date.year,
            "month": visit_date.month,
            "day": visit_date.day,
            "weekday": visit_date.weekday(),
            "client": "/".join(normalized_clients),
            "city": cities.get(norm(raw_city), city_name(raw_city)) or "Não informado",
            "origin": {"INDUSTRIA": "Indústria", "REVENDA": "Revenda", "REPRESENTANTE": "Representante"}.get(origin, "Não informado"),
            "motive": MOTIVES.get(code, "Não informado"),
            "motiveCode": code if code in MOTIVES else "",
            "status": status or "Responsável",
        })

    crms = []
    for row in workbook["BASE_CRM"].iter_rows(min_row=2, values_only=True):
        opened, closed = as_date(row[10]), as_date(row[11])
        raw_days = (closed - opened).days if opened and closed else None
        invalid = raw_days is not None and raw_days < 0
        lab_raw, type_key = clean(row[2]).upper(), norm(row[8])
        raw_product, raw_client = clean(row[6]).upper(), clean(row[5]).upper()
        try:
            crm_number = int(float(clean(row[0]))) if clean(row[0]) else None
        except ValueError:
            crm_number = None
        crms.append({
            "crm": crm_number,
            "status": clean(row[1]).upper() or "NÃO INFORMADO",
            "lab": "SIM" if lab_raw == "SIM" else "NÃO" if lab_raw == "NÃO" else "NÃO INFORMADO",
            "cause": clean(row[3]).upper() or "NÃO INFORMADO",
            "tech": tech_name(row[4]),
            "client": clients.get(norm(raw_client), raw_client),
            "product": products.get(norm(raw_product), raw_product) or "NÃO INFORMADO",
            "defect": clean(row[7]).upper() or "NÃO INFORMADO",
            "type": "INDÚSTRIA" if type_key == "INDUSTRIA" else "LOJA" if type_key == "LOJA" else "NÃO INFORMADO",
            "priority": clean(row[9]).split(" - ")[0].upper() or "NÃO INFORMADA",
            "opened": opened.isoformat() if opened else None,
            "closed": closed.isoformat() if closed else None,
            "days": None if invalid else raw_days,
            "invalid": invalid,
            "month": opened.month if opened else None,
            "year": opened.year if opened else None,
        })

    payload = {
        "meta": {
            "year": max([visit["year"] for visit in visits] or [2026]),
            "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
            "source": workbook_path.name,
            "slaDays": 90,
            "team": TEAM,
            "motives": MOTIVES,
            "excluded": excluded,
        },
        "visits": visits,
        "crms": crms,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Visitas válidas: {len(visits)} | CRMs: {len(crms)} | Exclusões: {excluded}")
    print(f"Base atualizada: {OUT}")


if __name__ == "__main__":
    main()
