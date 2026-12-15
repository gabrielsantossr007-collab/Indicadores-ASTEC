import { Camera } from "lucide-react";
import { useRef } from "react";
import { useTeamPhotos } from "@/context/TeamPhotoContext";
import { cn } from "@/lib/utils";

interface Props {
  name: string;
  initials: string;
  defaultPhoto?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: { box: "size-10 text-sm", icon: "size-5" },
  md: { box: "size-14 text-lg", icon: "size-6" },
  lg: { box: "size-24 text-2xl", icon: "size-8" },
};

export function TeamAvatar({ name, initials, defaultPhoto, size = "md", className }: Props) {
  const { photos, addPhoto } = useTeamPhotos();
  const inputRef = useRef<HTMLInputElement>(null);
  const photo = photos[name] ?? defaultPhoto;

  return (
    <div className={cn("group/avatar relative shrink-0", className)}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label={photo ? `Trocar foto de ${name}` : `Adicionar foto de ${name}`}
        title={photo ? "Trocar foto" : "Adicionar foto"}
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-full border border-wine-bright/25 bg-gradient-to-br from-wine/40 to-wine/5 font-display text-rose transition-colors hover:border-rose/60 focus-visible:ring-2 focus-visible:ring-rose focus-visible:outline-none",
          sizes[size].box,
        )}
      >
        {photo ? (
          <img src={photo} alt={`Retrato de ${name}`} className="size-full object-cover" />
        ) : (
          <span aria-hidden>{initials}</span>
        )}
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-[#060b18]/70 text-ink opacity-0 transition-opacity duration-200 group-hover/avatar:opacity-100 focus-visible:opacity-100"
        >
          <Camera className={sizes[size].icon} />
        </span>
      </button>
      {!photo ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full border border-[#060b18] bg-wine-bright text-white"
        >
          <Camera className="size-2.5" />
        </span>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void addPhoto(name, file);
        }}
      />
    </div>
  );
}
