/**
 * Scene data for the scroll-scrub journey.
 *
 * One continuous film, cut at its color holds into five consecutive clips so
 * each chapter owns its own stretch of the same take. Every poster is the
 * exact first frame of the encoded clip beside it.
 */
import { createElement } from "react";

import type { ScrollScrubScene, ScrollScrubTheme } from "@/components/scroll-scrub/scroll-scrub";

export const scrollScrubTheme: ScrollScrubTheme = {
  accent: "#E5352F",
  background: "#080808",
  ink: "#F2F2F2",
  muted: "#B9B9B9",
};

const world = (name: string) => `/assets/world/${name}`;

const quoteActions = createElement(
  "div",
  { className: "bm-journey-actions" },
  createElement(
    "a",
    { className: "bm-slab", href: "#quote" },
    createElement("span", null, "Get a quote"),
  ),
  createElement("a", { className: "bm-phone-link", href: "tel:+14086060325" }, "Call 408-606-0325"),
);

export const scrollScrubScenes: ScrollScrubScene[] = [
  {
    body: "Color change wraps, clear paint protection film and colored PPF, installed in Santa Clara. Scroll to see one car in three finishes.",
    clip: world("scene-01.mp4"),
    id: "start",
    kicker: "BM Wrapz · Santa Clara",
    label: "Start",
    mobileClip: world("scene-01-mobile.mp4"),
    mobilePoster: world("scene-01-mobile-poster.png"),
    poster: world("scene-01-poster.png"),
    scroll: 1.3,
    tags: ["Inozetek Certified Installer", "Inozetek Apex Dealer"],
    title: "Vinyl wrap and PPF.",
  },
  {
    align: "right",
    body: "A full color change in Inozetek gloss film, applied over the factory paint.",
    clip: world("scene-02.mp4"),
    id: "ruby",
    kicker: "Vinyl wrap · Gloss",
    label: "Ruby",
    mobileClip: world("scene-02-mobile.mp4"),
    mobilePoster: world("scene-02-mobile-poster.png"),
    poster: world("scene-02-poster.png"),
    scroll: 1.7,
    tags: ["Vinyl wrap", "Super gloss"],
    title: "Ruby Star.",
  },
  {
    body: "A full wrap covers every painted panel for a complete color change.",
    clip: world("scene-03.mp4"),
    id: "blue",
    kicker: "Vinyl wrap · Full color change",
    label: "Blue",
    mobileClip: world("scene-03-mobile.mp4"),
    mobilePoster: world("scene-03-mobile-poster.png"),
    poster: world("scene-03-poster.png"),
    scroll: 1.7,
    tags: ["Vinyl wrap", "Full color change"],
    title: "Miami Blue.",
  },
  {
    align: "right",
    body: "Colored paint protection film changes the finish and protects the paint from rock chips.",
    clip: world("scene-04.mp4"),
    id: "stealth",
    kicker: "Colored PPF · Satin",
    label: "Satin",
    mobileClip: world("scene-04-mobile.mp4"),
    mobilePoster: world("scene-04-mobile-poster.png"),
    poster: world("scene-04-poster.png"),
    scroll: 1.7,
    tags: ["Colored PPF", "Satin"],
    title: "Satin Black.",
  },
  {
    actions: quoteActions,
    body: "Send your vehicle's year, make and model and we will follow up by text or phone.",
    clip: world("scene-05.mp4"),
    id: "next",
    kicker: "Get a quote",
    label: "Quote",
    mobileClip: world("scene-05-mobile.mp4"),
    mobilePoster: world("scene-05-mobile-poster.png"),
    poster: world("scene-05-poster.png"),
    scroll: 1.1,
    title: "Request a quote.",
  },
];
