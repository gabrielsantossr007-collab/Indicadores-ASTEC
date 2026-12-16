import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { loadTeamPhotos, persistTeamPhotos, photoToDataUrl, type TeamPhotos } from "@/lib/teamPhotos";

interface TeamPhotoValue {
  photos: TeamPhotos;
  addPhoto: (name: string, file: File) => Promise<void>;
  removePhoto: (name: string) => void;
  hasPhoto: (name: string) => boolean;
  savePhotos: () => Promise<void>;
  saving: boolean;
  dirty: boolean;
  authenticated: boolean;
}

const TeamPhotoContext = createContext<TeamPhotoValue | null>(null);

export function TeamPhotoProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<TeamPhotos>(loadTeamPhotos);
  const [dirty, setDirty] = useState(false);



  const save = useCallback((next: TeamPhotos) => {
    const ok = persistTeamPhotos(next);
    if (!ok) {
      toast.warning("Foto aplicada apenas nesta sessão", {
        description: "O navegador recusou o armazenamento local — remova fotos antigas e tente novamente.",
      });
    }
    return next;
  }, []);

  const addPhoto = useCallback(
    async (name: string, file: File) => {
      try {
        const dataUrl = await photoToDataUrl(file);
        setPhotos((prev) => save({ ...prev, [name]: dataUrl }));
        setDirty(true);
        toast.success("Foto atualizada", { description: `${name} · imagem recortada e otimizada.` });
      } catch (error) {
        toast.error("Não foi possível usar esta imagem", {
          description: error instanceof Error ? error.message : "Tente outra foto.",
        });
        throw error;
      }
    },
    [save],
  );

  const removePhoto = useCallback(
    (name: string) => {
      setPhotos((prev) => {
        const next = { ...prev };
        delete next[name];
        return save(next);
      });
      setDirty(true);
      toast.info("Foto removida", { description: `${name} voltou a exibir as iniciais.` });
    },
    [save],
  );

  const savePhotos = useCallback(async () => {
    const ok = persistTeamPhotos(photos);
    if (!ok) throw new Error("O navegador não conseguiu armazenar as fotos. Remova algumas imagens e tente novamente.");
    setDirty(false);
    toast.success("Fotos salvas neste navegador", { description: "As fotos ficam disponíveis neste dispositivo e navegador." });
  }, [photos]);

  const value = useMemo<TeamPhotoValue>(
    () => ({ photos, addPhoto, removePhoto, hasPhoto: (name) => Boolean(photos[name]), savePhotos, saving: false, dirty, authenticated: false }),
    [photos, addPhoto, removePhoto, savePhotos, dirty],
  );

  return <TeamPhotoContext.Provider value={value}>{children}</TeamPhotoContext.Provider>;
}

export function useTeamPhotos(): TeamPhotoValue {
  const context = useContext(TeamPhotoContext);
  if (!context) throw new Error("useTeamPhotos precisa estar dentro de TeamPhotoProvider");
  return context;
}
