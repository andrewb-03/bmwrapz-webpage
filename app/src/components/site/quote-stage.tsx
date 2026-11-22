import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

type Phase = "form" | "leaving" | "thanks";

const SWAP_MS = 760;

/** Resolves once the clip can play without stalling, or after a short cap. */
function whenReady(video: HTMLVideoElement | null, capMs: number) {
  return new Promise<void>((resolve) => {
    if (!video || video.readyState >= 3) return resolve();
    const done = () => {
      video.removeEventListener("canplay", done);
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, capMs);
    video.addEventListener("canplay", done);
  });
}

export function QuoteStage({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("form");
  const [armed, setArmed] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let timer = 0;
    let live = true;

    async function onSent() {
      setArmed(true);
      // Let the card mount and the first frames buffer before anything moves.
      await new Promise((resolve) => window.requestAnimationFrame(() => resolve(null)));
      await whenReady(videoRef.current, 1200);
      const box = boxRef.current;
      const card = cardRef.current;
      if (!live || !box || !card) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (calm) {
        setPhase("thanks");
        return;
      }
      // Get the clip rolling while the card is still invisible, so it fades in
      // already in motion instead of starting from a held frame.
      const video = videoRef.current;
      if (video) {
        video.currentTime = 0;
        await Promise.race([
          video.play().catch(() => undefined),
          new Promise((resolve) => window.setTimeout(resolve, 600)),
        ]);
        await new Promise((resolve) => window.setTimeout(resolve, 120));
        if (!live) return;
      }
      box.style.height = `${box.offsetHeight}px`;
      void box.offsetHeight;
      box.style.height = `${card.offsetHeight}px`;
      setPhase("leaving");
      const top = box.getBoundingClientRect().top + window.scrollY - 84;
      if (document.documentElement.dataset.bmSmooth === "on") {
        window.dispatchEvent(new CustomEvent("bm:glide", { detail: { top } }));
      } else {
        window.scrollTo({ behavior: "smooth", top });
      }
      timer = window.setTimeout(() => {
        if (!live) return;
        setPhase("thanks");
        box.style.height = "";
        card.focus({ preventScroll: true });
      }, SWAP_MS);
    }

    window.addEventListener("bm:sent", onSent);
    return () => {
      live = false;
      window.removeEventListener("bm:sent", onSent);
      window.clearTimeout(timer);
    };
  }, []);

  function again() {
    videoRef.current?.pause();
    setPhase("form");
  }

  return (
    <div className="bm-wrap">
      <div
        className="bm-stage"
        data-phase={phase}
        onFocusCapture={() => setArmed(true)}
        onPointerDownCapture={() => setArmed(true)}
        ref={boxRef}
      >
        <div className="bm-quote" inert={phase !== "form"}>
          {children}
        </div>
        {armed ? (
          <div
            aria-hidden={phase === "form"}
            className="bm-thanks"
            inert={phase === "form"}
            ref={cardRef}
            role="status"
            tabIndex={-1}
          >
            <div className="bm-thanks__head">
              <img
                alt="BM Wrapz Automotive Restyling"
                height="103"
                src="/assets/brand/logo.png"
                width="520"
              />
              <h2>Thank you for your interest.</h2>
              <p>We will get back to you as soon as possible.</p>
            </div>
            <div className="bm-thanks__film">
              <video
                aria-hidden="true"
                loop
                muted
                playsInline
                poster="/assets/thanks/gtr-poster.jpg"
                preload="auto"
                ref={videoRef}
              >
                <source
                  media="(max-width: 700px)"
                  src="/assets/thanks/gtr-mobile.mp4"
                  type="video/mp4"
                />
                <source src="/assets/thanks/gtr.mp4" type="video/mp4" />
              </video>
            </div>
            <button className="bm-thanks__again" onClick={again} type="button">
              Send another request
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
