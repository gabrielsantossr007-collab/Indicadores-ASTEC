const STORAGE_KEY = "astec.team-photos.v1";
const PHOTO_SIZE = 480;

export type TeamPhotos = Record<string, string>;

function isDataImage(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("data:image/");
}

export function loadTeamPhotos(): TeamPhotos {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(Object.entries(parsed as Record<string, unknown>).filter(([, value]) => isDataImage(value))) as TeamPhotos;
  } catch {
    return {};
  }
}

export function persistTeamPhotos(photos: TeamPhotos): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
    return true;
  } catch {
    return false;
  }
}

function readImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível abrir a imagem."));
    };
    image.src = url;
  });
}

/** Recorta a foto no centro em formato quadrado e devolve um JPEG leve para o navegador. */
export async function photoToDataUrl(file: File, size = PHOTO_SIZE): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Selecione um arquivo de imagem.");
  if (file.size > 12 * 1024 * 1024) throw new Error("A imagem deve ter no máximo 12 MB.");

  const image = await readImage(file);
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) throw new Error("Imagem sem dimensões válidas.");

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Navegador sem suporte a processamento de imagem.");

  context.imageSmoothingQuality = "high";
  context.fillStyle = "#0b1428";
  context.fillRect(0, 0, size, size);
  context.drawImage(
    image,
    (image.naturalWidth - side) / 2,
    (image.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );

  return canvas.toDataURL("image/jpeg", 0.86);
}
