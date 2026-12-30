import Image from "next/image";

const corner =
  "M34 96C30 60 22 44 6 34 22 34 30 26 34 6 44 22 60 30 96 34M34 34C18 18 2 18 2 6 14 2 20 14 34 34M48 48C62 46 70 54 66 62 60 68 52 60 58 56M20 96C16 78 8 74 2 78M96 20C78 16 74 8 78 2";
const crest =
  "M229 34C214 34 206 22 214 14 222 10 226 20 220 22M229 34C244 34 252 22 244 14 236 10 232 20 238 22M229 28C222 16 224 8 229-2 234 8 236 16 229 28M206 34C190 34 180 24 166 28M252 34C268 34 278 24 292 28";
const rails =
  "M34 96V474M424 96V474M96 34H200M258 34H362M96 536H200M258 536H362M25 110V460M433 110V460M110 25H176M282 25H348M110 545H176M282 545H348";
const corners = [undefined, "translate(458 0) scale(-1 1)", "translate(0 570) scale(1 -1)", "translate(458 570) scale(-1 -1)"];
/** Dark outline, metal, then a thin highlight. */
const strokes = [
  ["#05070c", 9],
  ["#93a3ba", 3.4],
  ["#dbe4f0", 1.1],
] as const;

export default function PhotoFrame() {
  return (
    <div data-photo className="relative ml-3.5 w-[min(250px,86%)] desk:ml-0 desk:w-auto">
      <div className="relative aspect-[4/5.15] overflow-hidden rounded-xs bg-[#0a0f18]">
        <Image
          src="/images/enzo-portrait.jpg"
          alt="Enzo Carnate, smirking and holding his Cloud Clubs lanyard"
          fill
          preload
          sizes="(width < 821px) 250px, 390px"
          className="object-cover object-[50%_22%]"
        />
        <div className="photo-shade absolute inset-0" />
      </div>
      <svg
        viewBox="0 0 458 570"
        preserveAspectRatio="none"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 size-[calc(100%+48px)] overflow-visible desk:-inset-[34px] desk:size-[calc(100%+68px)]"
      >
        {strokes.map(([stroke, width]) => (
          <g key={stroke} stroke={stroke} strokeWidth={width}>
            <path d={rails} />
            {corners.map((transform, i) => (
              <path key={i} d={corner} transform={transform} />
            ))}
            <path d={crest} />
            <path d={crest} transform="translate(0 570) scale(1 -1)" />
          </g>
        ))}
      </svg>
    </div>
  );
}
