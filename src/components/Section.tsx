import type { ReactNode } from "react";
import type { BiomeName } from "@/lib/cave/biomes";

type Props = {
  biome: BiomeName;
  id?: string;
  as?: "section" | "footer";
  className?: string;
  children: ReactNode;
};

/** One stop on the zipline. The cave engine finds these by `data-biome`. */
export default function Section({ biome, id, as: Tag = "section", className = "", children }: Props) {
  return (
    <Tag id={id} data-biome={biome} className={`relative z-1 pt-24 pb-28 desk:px-10 desk:pt-[150px] desk:pb-[190px] ${className}`}>
      {children}
    </Tag>
  );
}
