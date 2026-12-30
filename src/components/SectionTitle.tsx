import type { ReactNode } from "react";

const flourish = [
  "M220 50V34M220 34c-14 0-20-16-8-22 8-4 16 4 8 12M220 34c14 0 20-16 8-22-8-4-16 4-8 12",
  "M206 42C160 46 130 20 92 34c-16 6-12 20-2 18 8-2 6-12-2-10-30 6-52 0-78-4",
  "M234 42c46 4 76-22 114-8 16 6 12 20 2 18-8-2-6-12 2-10 30 6 52 0 78-4",
];

export default function SectionTitle({ as: Tag = "h2", children }: { as?: "h2" | "h3"; children: ReactNode }) {
  return (
    <div className="mb-7 text-center desk:mb-10">
      <svg viewBox="0 0 440 56" aria-hidden="true" className="mx-auto mb-1.5 h-14 w-[min(440px,84%)]">
        {flourish.map((d) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            className="draw-line stroke-ink stroke-2 transition-[stroke-dashoffset] duration-900 ease-in-out-strong lit:[stroke-dashoffset:0]"
          />
        ))}
      </svg>
      <Tag className="text-[clamp(52px,6.6vw,88px)] leading-none">{children}</Tag>
    </div>
  );
}
