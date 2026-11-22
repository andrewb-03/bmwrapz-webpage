import { useState } from "react";

const POSTS = [
  "DesK4O9Et51",
  "DdKt_KCHe95",
  "Da34aPCD0sT",
  "Ddc4RdqFCNJ",
  "Ddr3ltUkvkM",
  "DeK2G6qmFDA",
];
const ORIGIN = "https://www.instagram.com";

/**
 * Hand-picked Instagram posts, shown one at a time with Instagram's own post
 * frame. A post's frame is created the first time it is shown, then kept.
 */
export function InstaWall() {
  const [current, setCurrent] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const count = POSTS.length;

  function go(index: number) {
    const next = (index + count) % count;
    setCurrent(next);
    setSeen((list) => (list.includes(next) ? list : [...list, next]));
  }

  return (
    <>
      <div className="bm-svc-head">
        <div>
          <p className="bm-label">Instagram</p>
          <h2 className="bm-heading">Recent work.</h2>
        </div>
        <a
          className="bm-insta__follow"
          href={`${ORIGIN}/bmwrapzllc/`}
          rel="noopener"
          target="_blank"
        >
          Follow @bmwrapzllc
        </a>
      </div>
      <div
        aria-label="Recent Instagram posts"
        aria-roledescription="carousel"
        className="bm-insta"
        role="group"
      >
        <button
          aria-label="Previous post"
          className="bm-insta__nav"
          onClick={() => go(current - 1)}
          type="button"
        >
          <i aria-hidden="true" className="bm-insta__chev bm-insta__chev--prev" />
        </button>
        <div className="bm-insta__card">
          <p className="bm-insta__wait">Loading post...</p>
          {POSTS.map((id, index) =>
            seen.includes(index) ? (
              <iframe
                allow="encrypted-media"
                hidden={index !== current}
                key={id}
                onLoad={(event) => {
                  event.currentTarget.dataset.ready = "yes";
                }}
                scrolling="no"
                src={`${ORIGIN}/p/${id}/embed/`}
                title={`BM Wrapz Instagram post ${index + 1} of ${count}`}
              />
            ) : null,
          )}
        </div>
        <button
          aria-label="Next post"
          className="bm-insta__nav"
          onClick={() => go(current + 1)}
          type="button"
        >
          <i aria-hidden="true" className="bm-insta__chev" />
        </button>
        <div className="bm-insta__dots">
          {POSTS.map((id, index) => (
            <button
              aria-current={index === current}
              aria-label={`Show post ${index + 1} of ${count}`}
              key={id}
              onClick={() => go(index)}
              type="button"
            />
          ))}
        </div>
      </div>
    </>
  );
}
