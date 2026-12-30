import { hex, type Rgb } from "./draw";

export type BiomeName =
  | "entrance"
  | "crystal"
  | "mushroom"
  | "fern"
  | "honey"
  | "rain"
  | "spirits"
  | "lake"
  | "workshop"
  | "summit";

export type Particle = "dust" | "spark" | "leaf" | "rain" | "rise";
export type Prop = "crystal" | "mushroom" | "fern" | "comb" | "window" | "lantern";

export type Biome = {
  /** Color of the air. */
  air: Rgb;
  /** Color of lights, plants and particles. */
  light: Rgb;
  particle: Particle;
  prop?: { kind: Prop; count: number };
};

const biome = (air: string, light: string, particle: Particle, prop?: Biome["prop"]): Biome => ({
  air: hex(air),
  light: hex(light),
  particle,
  prop,
});

export const biomes: Record<BiomeName, Biome> = {
  entrance: biome("#24405f", "#bcd8f2", "dust"),
  crystal: biome("#523a94", "#cdb4ff", "spark", { kind: "crystal", count: 10 }),
  mushroom: biome("#22418a", "#a9c0ff", "dust", { kind: "mushroom", count: 6 }),
  fern: biome("#23502f", "#a9e3a4", "leaf", { kind: "fern", count: 12 }),
  honey: biome("#624320", "#ffd08c", "dust", { kind: "comb", count: 8 }),
  rain: biome("#1b4f5b", "#a5e6ee", "rain", { kind: "window", count: 6 }),
  spirits: biome("#443e60", "#d4c6f4", "dust", { kind: "mushroom", count: 6 }),
  lake: biome("#1b4a62", "#9fdcf0", "spark", { kind: "crystal", count: 4 }),
  workshop: biome("#52422a", "#ffd99a", "dust", { kind: "lantern", count: 4 }),
  summit: biome("#3a4652", "#f3e6c4", "rise"),
};
