import { facts, intro } from "@/data/portfolio";
import PhotoFrame from "./PhotoFrame";

export default function Hero() {
  return (
    <section
      data-biome="entrance"
      data-lit="true"
      className="relative z-1 grid items-center gap-12 pt-[104px] pb-16 desk:min-h-svh desk:grid-cols-[minmax(260px,min(390px,50svh))_1fr] desk:gap-[clamp(48px,7vw,96px)] desk:pb-[70px]"
    >
      <PhotoFrame />
      <div>
        <h1 className="text-[50px] leading-none desk:text-[clamp(60px,7.2vw,96px)]">Enzo Carnate</h1>
        <p className="mt-3 text-sm tracking-[0.05em] text-soft uppercase desk:text-[19px] desk:tracking-[0.13em]">
          Information Technology student
        </p>
        <div className="mt-5 max-w-[22em] space-y-3.5 text-[21px] leading-[1.36] desk:mt-7 desk:text-[26px]">
          {intro.map((paragraph) => (
            <p key={paragraph} className="text-balance">
              {paragraph}
            </p>
          ))}
        </div>
        <dl className="mt-6 grid gap-x-6 gap-y-2.5 desk:mt-8 desk:grid-cols-[auto_1fr]">
          {facts.map((fact) => (
            <div key={fact.label} className="desk:contents">
              <dt className="text-lamp">{fact.label}</dt>
              <dd className="text-soft">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
