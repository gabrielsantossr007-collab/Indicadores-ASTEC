import type { TeamMember } from "@/lib/types";

export const TEAM: TeamMember[] = [
  {
    name: "Alessandro Cita",
    role: "Coordenador Técnico e Comercial",
    badge: "Equipe ASTEC",
    initials: "AC",
    email: "Alessandro.cita@advancetintas.com.br",
    linkedin: "https://br.linkedin.com/in/alessandro-cita-132a3b41",
  },
  {
    name: "Alex Martoni",
    role: "Técnico de Assistência Técnica",
    badge: "Equipe ASTEC",
    initials: "AM",
    email: "Alex.martoni@advancetintas.com.br",
    linkedin: "https://www.linkedin.com/in/alex-martoni-inspetordaqualidade/",
  },
  {
    name: "Tiago Melo",
    role: "Técnico de Assistência Técnica",
    badge: "Equipe ASTEC",
    initials: "TM",
    email: "Tiago.melo@advancetintas.com.br",
    linkedin: "https://www.linkedin.com/in/tiago-melo-85ab47338/",
  },
  {
    name: "Misael Sousa",
    role: "Técnico de Assistência Técnica",
    badge: "Equipe ASTEC",
    initials: "MS",
    email: "misael.sousa@advancetintas.com.br",
    linkedin: "https://www.linkedin.com/in/misael-sousa-355a51261/",
  },
  {
    name: "Camilo Ferreira",
    role: "Técnico de Assistência Técnica",
    badge: "Equipe ASTEC",
    initials: "CF",
    email: "Camilo.ferreira",
    linkedin: "https://www.linkedin.com/in/camilo-adjalma-ferreira-21b142289/",
  },
  {
    name: "Gabriel Santos Rodrigues",
    role: "Aprendiz de Assistência Técnica",
    badge: "Equipe ASTEC",
    initials: "GS",
    photo: "/team/gabriel-santos-rodrigues.jpg",
    email: "aprendiz.assistencia@advancetintas.com",
    linkedin: "https://www.linkedin.com/in/gabriel-santos-rodrigues-507861413/",
  },
];

export const MOTIVES: Record<string, string> = {
  A: "Contato Comercial",
  B: "Contato Técnico",
  C: "Problema com Produto",
  D: "Problema de Aplicação",
  E: "Cursos/Palestras/Eventos",
};

export const EXCLUDED_KEYWORDS = [
  "MEDICO",
  "MÉDICO",
  "EXAME",
  "LEVAR CARRO",
  "DENTISTA",
  "FARMACIA",
  "FARMÁCIA",
  "BANCO",
  "CASA",
  "FOLGA",
  "FERIAS",
  "FÉRIAS",
  "FERIADO",
  "PARTICULAR",
  "PESSOAL",
];

export const TECH_CANON: Record<string, string> = {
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
};
