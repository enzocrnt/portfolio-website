const INK = "#0e1015";
const BONE = "#f1f0ea";
const NIGHT = "#141b28";
const GOLD = "#ffd479";

/** The pixel that does the clicking, from the top left. */
const POINT = "2 2";
const EDGE =
  "M0 0C1.4 5 2.6 8.5 4.2 11.6L8 11.4 6.4 15.2C8 17.8 9.8 20.2 12 22.6C8 21.8 5 22.4 3 24.4L0 33 -3 24.4C-5 22.4-8 21.8-12 22.6C-9.8 20.2-8 17.8-6.4 15.2L-8 11.4-4.2 11.6C-2.6 8.5-1.4 5 0 0z";
const HOLLOW =
  "M0 7.5C1.3 12 3.4 16 6.4 19.4C3.8 19.4 1.6 20.4 0 22.4C-1.6 20.4-3.8 19.4-6.4 19.4C-3.4 16-1.3 12 0 7.5z";
const GLOW = `<radialGradient id="g"><stop stop-color="${GOLD}" stop-opacity=".7"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient><circle cx="14" cy="14" r="14" fill="url(#g)"/>`;

/** A hollow arrow made of briar, with a thorn on each side. `active` fills it with gold. */
function drawCursor(active: boolean) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">${active ? GLOW : ""}<g transform="translate(2 2) rotate(-45) scale(1.08)"><path d="${EDGE}" fill="${BONE}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="${HOLLOW}" fill="${active ? GOLD : NIGHT}"/></g></svg>`;
}

/** Browsers that can't show the picture use the normal cursor named after it. */
const cursor = (active: boolean, normal: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(drawCursor(active))}") ${POINT}, ${normal}`;

/** The mouse cursor for the whole page. It is gold over links, buttons and Bracken. */
export const cursorStyles = [
  `html{cursor:${cursor(false, "auto")}}`,
  `a[href],button{cursor:${cursor(true, "pointer")}!important}`,
  `[data-part="grip"]{cursor:${cursor(true, "grab")}!important}`,
].join("");
