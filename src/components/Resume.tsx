import { resumeHref } from "@/data/portfolio";
import { buttonClass } from "./ActionLinks";
import Section from "./Section";

export default function Resume() {
  return (
    <Section id="resume" biome="workshop" className="text-center">
      <svg
        viewBox="0 0 430 190"
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        aria-hidden="true"
        className="mx-auto mb-7 h-auto w-[min(430px,92%)] stroke-ink"
      >
        <path d="M58 110h314M52 126h326M84 126q2 34-12 58M346 126q-2 34 12 58M84 110V52M346 110V52M84 56q66-30 131-8 65-22 131 8M84 82q66-22 131-4 65-18 131 4M84 52q-16-4-18-20 12-6 20 4M346 52q16-4 18-20-12-6-20 4" />
        <path d="M215 48v62M150 44v66M280 44v66" strokeWidth={2} />
      </svg>
      <h2 className="text-[clamp(46px,5.6vw,72px)]">Resume</h2>
      <a href={resumeHref} download className={`${buttonClass} mt-7`}>
        Download resume
      </a>
    </Section>
  );
}
