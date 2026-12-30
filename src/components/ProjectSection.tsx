import Image from "next/image";
import type { Project } from "@/data/portfolio";
import ActionLinks from "./ActionLinks";
import DrawnFrame from "./DrawnFrame";
import Section from "./Section";
import SectionTitle from "./SectionTitle";

const dim = "brightness-[.32] saturate-[.3] transition-[filter] duration-700 lit:brightness-100 lit:saturate-100";

export default function ProjectSection({ project }: { project: Project }) {
  const { name, fullName, biome, summary, detail, madeWith, links, images } = project;

  return (
    <Section biome={biome}>
      <SectionTitle as="h3">
        {name}
        {fullName && (
          <>
            <span className="sr-only">: </span>
            <span className="mt-3 block text-[clamp(25px,2.9vw,38px)] leading-tight text-soft">{fullName}</span>
          </>
        )}
      </SectionTitle>
      <DrawnFrame seed={name.length + 3}>
        <div className="relative grid aspect-4/3 place-items-center overflow-hidden rounded-md bg-[#0a0d13d9] desk:aspect-[16/9.6]">
          {images.length === 1 ? (
            <Image
              {...images[0]}
              alt={images[0].alt}
              sizes="(width < 821px) 86vw, 850px"
              className={`h-auto w-[86%] rounded shadow-[0_20px_40px_#0006] ${dim}`}
            />
          ) : (
            <div className={`absolute inset-x-[4%] inset-y-[7%] flex justify-center gap-[4%] ${dim}`}>
              {images.map((image) => (
                <Image
                  key={image.src}
                  {...image}
                  alt={image.alt}
                  sizes="(width < 821px) 45vw, 300px"
                  className="h-full w-auto rounded-[5%/2.4%] shadow-[0_20px_40px_#0006]"
                />
              ))}
            </div>
          )}
        </div>
      </DrawnFrame>
      <div className="mt-8 grid gap-2 text-soft desk:mt-[46px] desk:grid-cols-[1.15fr_1fr] desk:gap-x-[54px]">
        <p>{summary}</p>
        <div>
          <p>{detail}</p>
          <p className="mt-2.5 text-mid">{madeWith}</p>
          <ActionLinks links={links} project={name} />
        </div>
      </div>
    </Section>
  );
}
