/**
 * Bracken's voice. Put audio files (mp3, wav or m4a) in `public/sounds/`, then write their names here.
 * Bracken says nothing while these are empty.
 */
export const voice = {
  /** Played in order, one each time Bracken is tapped or dragged. */
  tapped: ["tap-1.mp3", "tap-2.mp3", "tap-3.mp3", "tap-4.mp3"] as string[],
  /** Played at the bottom of the page, when Bracken looks behind. */
  lookBack: "look-back.mp3",
};
