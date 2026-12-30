"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { startCave } from "@/lib/cave/engine";
import Bracken from "./Bracken";

type Cave = NonNullable<ReturnType<typeof startCave>>;

/** The page content with the moving cave behind it and Bracken in front. */
export default function CaveScene({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const main = useRef<HTMLElement>(null);
  const bracken = useRef<SVGSVGElement>(null);
  const cave = useRef<Cave>(null);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!canvas.current || !main.current || !bracken.current) return;
    cave.current = startCave({ canvas: canvas.current, main: main.current, bracken: bracken.current });
    return () => {
      cave.current?.destroy();
      cave.current = null;
    };
  }, []);

  const toggle = () => {
    cave.current?.setRunning(!running);
    setRunning(!running);
  };
  const label = running ? "Pause background" : "Play background";

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-1 h-lvh w-screen" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-1 bg-[radial-gradient(ellipse_at_50%_46%,#0000_45%,#050609c9_100%)]"
      />
      <main ref={main} className="relative mr-[68px] ml-5 desk:mx-auto desk:w-[min(1060px,100%-230px)]">
        {children}
        <Bracken ref={bracken} />
      </main>
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className="fixed right-2 bottom-3 z-30 flex size-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0b0c0ecc] text-[15px] leading-none font-bold motion-reduce:hidden desk:right-auto desk:bottom-3.5 desk:left-4 desk:h-9 desk:w-auto desk:px-3"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3.5 fill-current desk:size-2.5">
          <path d={running ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2 1l9 5-9 5z"} />
        </svg>
        <span className="hidden desk:inline">{label}</span>
      </button>
    </>
  );
}
