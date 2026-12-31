"use client";

import { useEffect, useSyncExternalStore } from "react";
import { sound } from "@/lib/sound";

const offOnServer = () => false;

/** Turns sound on and off, and gives every link and button on the page its tap. */
export default function SoundButton({ className }: { className: string }) {
  const on = useSyncExternalStore(sound.subscribe, sound.isPlaying, offOnServer);

  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    const pressed = (event: Event) => (event.target instanceof Element ? event.target.closest("a[href], button") : null);
    const isSoundButton = (element: Element | null) => element?.hasAttribute("data-sound-button");

    const wake = (event: Event) => {
      if (!isSoundButton(pressed(event))) sound.wake();
    };
    addEventListener("pointerup", wake, { signal });
    addEventListener("keydown", wake, { signal });
    addEventListener(
      "click",
      (event) => {
        const element = pressed(event);
        if (element && !isSoundButton(element)) sound.tap(element.hasAttribute("download"));
      },
      { signal },
    );
    document.addEventListener("visibilitychange", () => (document.hidden ? sound.hide() : sound.show()), { signal });
    return () => {
      listeners.abort();
      sound.stop();
    };
  }, []);

  return (
    <button type="button" data-sound-button onClick={sound.toggle} aria-label="Sounds" aria-pressed={on} className={className}>
      <svg viewBox="0 0 12 12" aria-hidden="true" className="size-4 fill-none stroke-current desk:size-3">
        <path d="M1 4.2h2L6 1.8v8.4L3 7.8H1z" className="fill-current" strokeWidth={0.8} strokeLinejoin="round" />
        <path d={on ? "M8 4.2q1.3 1.8 0 3.6M9.8 2.7q2.4 3.3 0 6.6" : "M8 4.4l3.2 3.2M11.2 4.4L8 7.6"} strokeWidth={1.2} strokeLinecap="round" />
      </svg>
      <span className="hidden desk:inline">Sounds</span>
    </button>
  );
}
