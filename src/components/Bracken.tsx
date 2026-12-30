import type { Ref } from "react";

const INK = "#0e1015";
const RED = "#dc5757";
const BONE = "#efecf1";
const BRONZE = "#b26d3d";
const SHINE = "#e6ac74";

/**
 * Bracken, a horned cave wanderer in a red cloak. He rides a bronze ring with his needle through it.
 * He glides with his cloak open at the top of the page or after a click, and can be dragged.
 * At the bottom he stands and looks at the contacts.
 * (0, 0) is where the ring holds the line. The engine poses the parts by `data-part`,
 * and the shapes that change between standing and riding are in `lib/cave/bracken.ts`.
 */
export default function Bracken({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-4 size-2.5 overflow-visible opacity-0 will-change-transform"
    >
      <g data-part="all" stroke={INK} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
        <g data-part="ring" fill="none">
          <circle cx={2} cy={23} r={17} strokeWidth={11} />
          <circle cx={2} cy={23} r={17} stroke={BRONZE} strokeWidth={7} />
          <path d="M-12 14A17 17 0 0 1-5 7.5M10 7A18 18 0 0 1 19 17M18 33A18 18 0 0 1 8 40M-9 36A18 18 0 0 1-15 28" stroke={SHINE} strokeWidth={1.5} />
          <circle cy={1} r={5.8} fill={BRONZE} strokeWidth={2.4} />
          <path d="M-3-1Q0-4 3-1" stroke={SHINE} strokeWidth={1.4} />
        </g>
        <path data-part="flap" fill="#a93548" />
        <path data-part="feet" fill={INK} strokeWidth={1.6} />
        <path data-part="cloak" fill={RED} />
        <path data-part="creases" fill="none" strokeWidth={2} />
        <path data-part="folds" fill="none" strokeWidth={2.4} />
        {/* inside of the cloak and its ragged lining, seen while gliding */}
        <path data-part="hem" fill="#c94a4d" />
        <path data-part="lining" fill={INK} strokeWidth={1} />
        <g data-part="pin" fill={BONE}>
          <path d="M-1.6 5V46L-3.6 51-3.8 62 0 138 3.8 62 3.6 51 1.6 46V5z" strokeWidth={5} paintOrder="stroke" />
          <ellipse rx={5} ry={6.2} strokeWidth={5} paintOrder="stroke" />
          <path d="M0 4V10" stroke={BONE} strokeWidth={2.6} />
          <ellipse rx={2.4} ry={3.4} fill={INK} stroke="none" />
        </g>
        <path data-part="legs" fill={INK} strokeWidth={1.6} />
        <g data-part="head">
          <g data-part="collar">
            <path d="M-15 37L-14 46Q-3 43 9 46L8 36z" fill={INK} />
            <path d="M-11 43Q-2 38 7 42L6 45Q-1 44-3 48-5 45-11 45z" fill={RED} stroke="none" />
          </g>
          <path data-part="mask" fill={BONE} />
          <g data-part="eyes" fill={INK} stroke="none">
            <ellipse />
            <ellipse />
          </g>
        </g>
        {/* The area that can be clicked or dragged. */}
        <rect data-part="grip" fill="transparent" stroke="none" className="pointer-events-auto cursor-grab active:cursor-grabbing motion-reduce:pointer-events-none" />
      </g>
    </svg>
  );
}
