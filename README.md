# Enzo Carnate's portfolio

**My projects, at the end of a zipline.**
Scroll, and a small cave wanderer named Bracken rides through the things I've built. Each project has its own colors, plants and weather.

![The top of the portfolio, with Enzo's photo, introduction and Bracken gliding beside it](docs/home.jpg)

I'm an Information Technology student at the University of Santo Tomas, specializing in Network and Security. I wanted a portfolio that shows my work and is also fun to scroll through.

## What's inside

- **Five projects:** Reroll, offload, Mealzy, Scrapbook and TanDEM, with demos and code where they're public.
- **Experience, skills, resume and contact links.**
- **Bracken.** He glides at the top, rides the line as you scroll, and stands by the contacts at the bottom. Click or drag him anywhere to take him off the line until you scroll again.
- **Sound.** Hear the cave change from section to section, the zipline zip, and the lamps ring as Bracken passes. It starts at your first click, tap or key press, because browsers don't allow it sooner. The Sounds button turns it off.
- **Comfortable to look at.** A button pauses the background and Bracken, and it stays still for visitors who prefer reduced motion.
- **Lighter when it needs to be.** If a browser draws the cave slowly, it switches to a version with less detail.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.

## How it works

The site uses Next.js, React, TypeScript and Tailwind CSS. The cave is drawn on a canvas and Bracken is an SVG, with no animation library. The sounds are made in the browser while you scroll. Only Bracken's voice uses audio files.

| To change | Edit |
| --- | --- |
| Text, projects, skills and links | `src/data/portfolio.ts` |
| Page sections | `src/components/` |
| Colors and fonts | `src/app/globals.css` |
| Each section's colors, plants and particles | `src/lib/cave/biomes.ts` |
| Each section's background sound | `src/lib/sound/ambience.ts` |
| The mouse cursor | `src/lib/cursor.ts` |
| Which zipline sound plays | `src/data/sound.ts` |
| The zipline sounds themselves | `src/lib/sound/zipline.ts` |
| Taps, lamps and clinks | `src/lib/sound/voices.ts`, `src/lib/sound/index.ts` |
| Bracken's voice files | `src/data/voice.ts` |
| Bracken's drawing and movement | `src/components/Bracken.tsx`, `src/lib/cave/bracken.ts` |

## Give Bracken a voice

1. Put your audio files in `public/sounds/`. Use mp3, wav or m4a, and one file for each line.
2. Write their names in `src/data/voice.ts`:

   ```ts
   tapped: ["tap-1.mp3", "tap-2.mp3"] as string[],
   lookBack: "look-back.mp3",
   ```

3. Save, refresh the page and click anywhere to start the sound.

`tapped` plays one line each time Bracken is tapped or dragged, in order. `lookBack` plays when Bracken looks behind at the bottom of the page. Silence at the start is skipped and the loudness is matched for you. If a file doesn't play, the browser console says which one.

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
