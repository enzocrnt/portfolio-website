import { experience } from "@/data/portfolio";
import Section from "./Section";
import SectionTitle from "./SectionTitle";

export default function Experience() {
  return (
    <Section id="experience" biome="spirits">
      <SectionTitle>Experience</SectionTitle>
      <ul className="grid gap-10 desk:grid-cols-2 desk:gap-[60px]">
        {experience.map((job) => (
          <li key={job.organization} className="space-y-2 text-soft">
            <h3 className="text-[33px] leading-[1.1] text-gold">{job.role}</h3>
            <p className="text-lamp">
              {job.organization} ({job.period})
            </p>
            <p>{job.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
