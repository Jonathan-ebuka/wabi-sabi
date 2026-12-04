import Image from "next/image";
import type { Photo } from "@/lib/media";

type Props = Omit<React.HTMLAttributes<HTMLDivElement>, "placeholder"> & {
  photo: Photo;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Crop the photo to the frame (default). Turn off to show a cut-out photo whole. */
  clip?: boolean;
  /** Shown inside the frame while no photo has been supplied. */
  placeholder?: React.ReactNode;
  placeholderClassName?: string;
};

/** A cropped photo (give `className` a position: relative or absolute), or a branded placeholder block until a real photo is added. */
export function PhotoFrame({
  photo,
  sizes,
  className = "",
  priority,
  clip = true,
  placeholder,
  placeholderClassName = "bg-ember",
  ...rest
}: Props) {
  return (
    <div {...rest} className={`${clip || !photo.src ? "overflow-hidden" : ""} ${className}`}>
      {photo.src ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={photo.cutout ? "object-contain" : "object-cover"}
        />
      ) : (
        <div
          role="img"
          aria-label={photo.alt}
          className={`absolute inset-0 flex items-center justify-center ${placeholderClassName}`}
        >
          {placeholder}
        </div>
      )}
    </div>
  );
}
