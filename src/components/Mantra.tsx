import { PhotoFrame } from "@/components/PhotoFrame";
import { mantraPhotos as photos, type Photo } from "@/lib/media";

/**
 * The homepage mantra, set as a collage: each line of the mantra shares a row
 * with photos, like a gallery wall. Phones stack each line above its photos.
 */
const line =
  "whitespace-nowrap text-[11.5vw] font-semibold leading-[0.92] tracking-[-0.045em] md:text-[4.6vw] xl:text-[4.1rem]";

function Tile({ photo, className }: { photo: Photo; className: string }) {
  return (
    <PhotoFrame
      photo={photo}
      sizes="(min-width: 768px) 30vw, 50vw"
      clip={!photo.cutout}
      // Framed photos cast a soft shadow; cut-outs get one around their own outline.
      className={`relative ${
        photo.cutout
          ? "drop-shadow-[0_18px_22px_rgb(0_0_0/0.35)]"
          : "shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55)]"
      } ${className}`}
      placeholderClassName="bg-ember-deep"
      placeholder={<span className="font-jp text-2xl text-cream/25">侘寂</span>}
      data-reveal
    />
  );
}

export function Mantra() {
  return (
    <div className="mx-auto max-w-6xl">
      <h2 className="sr-only">Our mantra</h2>
      <div className="grid grid-cols-2 items-center gap-x-4 gap-y-8 md:grid-cols-12 md:gap-x-6 md:gap-y-14">
        {/* Row 1 */}
        <p className={`col-span-2 md:col-span-5 ${line}`} data-reveal>
          Nothing here
          <br />
          is perfect.
        </p>
        <Tile photo={photos.one} className="aspect-[3/2] md:col-span-4" />
        <Tile photo={photos.two} className="aspect-[4/5] md:col-span-3 md:mx-auto md:w-4/5" />

        {/* Row 2 */}
        <p className={`col-span-2 md:col-span-5 md:col-start-5 md:row-start-2 md:text-right ${line}`} data-reveal>
          Something here
          <br />
          is extraordinary.
        </p>
        <Tile photo={photos.three} className="aspect-[7/6] md:col-span-4 md:col-start-1 md:row-start-2" />
        <Tile photo={photos.four} className="aspect-[4/5] md:col-span-3 md:col-start-10 md:row-start-2 md:mx-auto md:w-3/4" />

        {/* Row 3 */}
        <p className={`col-span-2 md:col-span-6 ${line}`} data-reveal>
          Everything here
          <br />
          is unforgettable.
        </p>
        <Tile photo={photos.five} className="aspect-[3/5] w-3/4 justify-self-center md:col-span-4 md:w-1/2" />
        <div aria-hidden="true" className="flex flex-col items-center justify-center gap-1 md:col-span-2" data-reveal>
          {["", "侘", "寂", ""].map((glyph, i) => (
            <span
              key={i}
              className="flex size-9 items-center justify-center rounded-full border border-cream/80 font-jp text-base md:size-10"
            >
              {glyph}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-20 text-center text-sm md:mt-28 md:text-base">
        <strong className="font-semibold">Made</strong> in Lagos, served{" "}
        <strong className="font-semibold">with intention</strong>.
      </p>
    </div>
  );
}
