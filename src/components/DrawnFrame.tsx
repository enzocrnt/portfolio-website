"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { drawnFramePath } from "@/lib/drawn-frame";

/** A slightly uneven, hand-drawn border that is redrawn to fit its content. */
export default function DrawnFrame({ seed, children }: { seed: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<{ width: number; height: number; d: string } | null>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const small = innerWidth <= 820;
      const outset = small ? 12 : 22;
      const width = element.offsetWidth + outset * 2;
      const height = element.offsetHeight + outset * 2;
      setFrame({ width, height, d: drawnFramePath(width, height, small ? 18 : 34, seed) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [seed]);

  return (
    <div ref={box} className="relative">
      {children}
      {frame && (
        <svg
          viewBox={`0 0 ${frame.width} ${frame.height}`}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 size-[calc(100%+24px)] overflow-visible desk:-inset-[22px] desk:size-[calc(100%+44px)]"
        >
          <path d={frame.d} fill="none" stroke="#e6e7e2" strokeWidth={2.2} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
