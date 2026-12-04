import { PhotoFrame } from "@/components/PhotoFrame";
import { mantraPhotos as photos, type Photo } from "@/lib/media";

/**
 * The homepage mantra, set as a collage: each line of the mantra shares a row
 * with photos, like a gallery wall. Phones stack each line above its photos.
 */
const line =
  "whitespace-nowrap text-[12.5vw] font-semibold leading-[0.9] tracking-[-0.045em] md:text-[6vw] xl:text-[5.25rem]";

function Tile({ photo, className }: { photo: Photo; className: string }) {
  return (
    <PhotoFrame
      photo={photo}
      sizes="(min-width: 768px) 25vw, 60vw"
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
      {/* Text takes most of each row; photos sit smaller beside it.
          Phones: 5 columns, so each line's two photos split 3 + 2. */}
      <div className="grid grid-cols-5 items-center gap-x-4 gap-y-6 md:grid-cols-12 md:gap-x-6 md:gap-y-10">
        {/* Row 1 */}
        <p className={`col-span-5 md:col-span-7 ${line}`} data-reveal>
          Nothing here
          <br />
          is perfect.
        </p>
        <Tile photo={photos.one} className="col-span-3 aspect-[3/2] md:col-span-3" />
        <Tile photo={photos.two} className="col-span-2 aspect-[4/5] md:col-span-2" />

        {/* Row 2 */}
        <p className={`col-span-5 md:col-span-7 md:col-start-4 md:row-start-2 md:text-right ${line}`} data-reveal>
          Something here
          <br />
          is extraordinary.
        </p>
        <Tile photo={photos.three} className="col-span-3 aspect-[7/6] md:col-span-3 md:col-start-1 md:row-start-2" />
        <Tile photo={photos.four} className="col-span-2 aspect-[4/5] md:col-span-2 md:col-start-11 md:row-start-2" />

        {/* Row 3 */}
        <p className={`col-span-5 md:col-span-7 ${line}`} data-reveal>
          Everything here
          <br />
          is unforgettable.
        </p>
        <Tile photo={photos.five} className="col-span-3 mx-auto aspect-[3/5] w-1/2 md:col-span-3" />
        <div aria-hidden="true" className="col-span-2 flex flex-col items-center justify-center gap-1" data-reveal>
          {["", "侘", "寂", ""].map((glyph, i) => (
            <span
              key={i}
              className="flex size-8 items-center justify-center rounded-full border border-cream/80 font-jp text-sm md:size-9 md:text-base"
            >
              {glyph}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-12 text-center text-sm md:mt-16 md:text-base">
        <strong className="font-semibold">Made</strong> in Lagos, served{" "}
        <strong className="font-semibold">with intention</strong>.
      </p>
    </div>
  );
}
