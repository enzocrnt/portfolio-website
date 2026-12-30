import type { CSSProperties } from "react";
import { skills } from "@/data/portfolio";
import Section from "./Section";
import SectionTitle from "./SectionTitle";

export default function Skills() {
  return (
    <Section id="skills" biome="lake">
      <SectionTitle>Skills</SectionTitle>
      <ul className="grid gap-9 desk:grid-cols-6 desk:gap-x-9 desk:gap-y-12">
        {skills.map((skill) => (
          <li
            key={skill.name}
            style={{ "--charm": skill.color } as CSSProperties}
            className="group text-center desk:col-span-2 desk:nth-4:col-start-2"
          >
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="mx-auto mb-3.5 size-[76px] overflow-visible stroke-[#8d98a0] transition-[translate,rotate,stroke] duration-300 ease-out-strong group-hover:-translate-y-[7px] group-hover:-rotate-5 lit:stroke-(--charm) desk:size-[92px]"
            >
              <path
                d="M50 3C66 3 97 26 97 50S70 97 50 97 3 74 3 50 34 3 50 3z"
                className="fill-[#0a0d13d9] stroke-2 transition-[fill] duration-500 [vector-effect:non-scaling-stroke] lit:fill-[#141a24]"
              />
              <path
                d={skill.icon}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="fill-none stroke-[2.4] [vector-effect:non-scaling-stroke]"
              />
            </svg>
            <h3 className="text-[27px] leading-[1.1] text-(--charm)">{skill.name}</h3>
            <p className="mt-2 text-xl leading-[1.38] text-soft">{skill.items.join(", ")}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
