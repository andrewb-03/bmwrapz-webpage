import { useEffect } from "react";

/**
 * Smooths wheel and trackpad input into one continuous scroll, so the film
 * advances frame by frame instead of jumping a notch at a time. Client only,
 * and off for visitors who ask for reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let stopped = false;
    let destroy: (() => void) | undefined;

    void import("lenis").then(({ default: Lenis }) => {
      if (stopped) return;
      const lenis = new Lenis({
        anchors: true,
        lerp: 0.075,
        smoothWheel: true,
        wheelMultiplier: 0.85,
      });
      const loop = (time: number) => {
        lenis.raf(time);
        frame = window.requestAnimationFrame(loop);
      };
      frame = window.requestAnimationFrame(loop);
      const onGlide = (event: Event) => {
        const top = (event as CustomEvent<{ top: number }>).detail?.top;
        if (typeof top === "number") lenis.scrollTo(top, { duration: 0.9 });
      };
      window.addEventListener("bm:glide", onGlide);
      document.documentElement.dataset.bmSmooth = "on";
      destroy = () => {
        window.removeEventListener("bm:glide", onGlide);
        delete document.documentElement.dataset.bmSmooth;
        lenis.destroy();
      };
    });

    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      destroy?.();
    };
  }, []);

  return null;
}
