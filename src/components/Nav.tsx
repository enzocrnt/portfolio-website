"use client";

import { useEffect, useState } from "react";

const tabs = ["projects", "experience", "skills", "resume", "contact"] as const;
type Tab = (typeof tabs)[number];

/** The last section whose top has passed the middle of the screen. */
function useCurrentTab() {
  const [current, setCurrent] = useState<Tab | null>(null);

  useEffect(() => {
    const update = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const passed = tabs.filter((id) => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top < innerHeight / 2;
      });
      setCurrent(atEnd ? "contact" : (passed.at(-1) ?? null));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return current;
}

const line =
  "draw-line stroke-[#dfe5ee] stroke-[1.6] [vector-effect:non-scaling-stroke] transition-[stroke-dashoffset] duration-[420ms] ease-out-strong group-aria-[current]:[stroke-dashoffset:0] group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]";

export default function Nav() {
  const current = useCurrentTab();

  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex justify-evenly bg-linear-to-b from-[#05070cf2] from-30% to-transparent px-1 pt-2.5 pb-6 desk:justify-center desk:gap-4 desk:px-5 desk:pt-5 desk:pb-9"
    >
      {tabs.map((id) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={current === id ? "true" : undefined}
          className="group pointer-events-auto relative px-[5px] pt-1.5 pb-[17px] text-[18.5px] leading-tight text-[#c3c9d0] capitalize transition-colors duration-200 hover:text-white focus-visible:text-white aria-[current]:text-white desk:px-3.5 desk:pb-5 desk:text-[23px]"
        >
          {id}
          <svg
            viewBox="0 0 120 18"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[18px] w-full overflow-visible"
          >
            <path pathLength={1} className={line} d="M58 9C48 9 46 3 38 5 32 7 36 12 40 9M40 9H2" />
            <path pathLength={1} className={line} d="M62 9C72 9 74 3 82 5 88 7 84 12 80 9M80 9H118" />
          </svg>
          <svg
            viewBox="-60 0 120 18"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[18px] w-full overflow-visible"
          >
            <path
              d="M0 3L5 9 0 15-5 9z"
              className="-translate-y-[5px] fill-[#f4f1e6] opacity-0 transition-[opacity,translate] duration-300 ease-out-strong group-aria-[current]:translate-y-0 group-aria-[current]:opacity-100"
            />
          </svg>
        </a>
      ))}
    </nav>
  );
}
