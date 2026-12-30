# Enzo Carnate's portfolio

**My projects, at the end of a zipline.**
Scroll, and a small cave wanderer named Bracken rides through the things I've built. Each project has its own colors, plants and weather.

![The top of the portfolio, with Enzo's photo, introduction and Bracken gliding beside it](docs/home.jpg)

I'm an Information Technology student at the University of Santo Tomas, specializing in Network and Security. I wanted a portfolio that shows my work and is also fun to scroll through.

## What's inside

- **Five projects:** Reroll, offload, Mealzy, Scrapbook and TanDEM, with demos and code where they're public.
- **Experience, skills, resume and contact links.**
- **Bracken.** He glides at the top, rides the line as you scroll, and stands by the contacts at the bottom. Click or drag him anywhere to take him off the line until you scroll again.
- **Comfortable to look at.** A button pauses the background, and it stays still for visitors who prefer reduced motion.
- **Lighter when it needs to be.** If a browser draws the cave slowly, it switches to a version with less detail.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.

## How it works

The site uses Next.js, React, TypeScript and Tailwind CSS. The cave is drawn on a canvas and Bracken is an SVG, with no animation library.

| To change | Edit |
| --- | --- |
| Text, projects, skills and links | `src/data/portfolio.ts` |
| Page sections | `src/components/` |
| Colors and fonts | `src/app/globals.css` |
| Each section's colors, plants and particles | `src/lib/cave/biomes.ts` |
| Bracken's drawing and movement | `src/components/Bracken.tsx`, `src/lib/cave/bracken.ts` |

## Checks

```
npm run lint
npm run typecheck
npm run build
```

GitHub runs all three on every push. They check the code, not how the page looks, so look at it in a browser too. What changed in each version is in the [changelog](CHANGELOG.md).

## Limits

Dragging Bracken was tested with a mouse and simulated taps, not with a finger on a real phone.

## Credits

- Bracken is inspired by Hornet from Team Cherry's *Hollow Knight* games. This is a personal site and isn't affiliated with or endorsed by Team Cherry.
- The text is set in [EB Garamond](https://github.com/octaviopardo/EBGaramond12), under the SIL Open Font License 1.1.
- The LinkedIn, GitHub and Facebook logos belong to their owners.
