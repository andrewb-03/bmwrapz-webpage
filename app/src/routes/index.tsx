import { createFileRoute } from "@tanstack/react-router";

import { ScrollScrub } from "@/components/scroll-scrub/scroll-scrub";
import { InstaWall } from "@/components/site/insta-wall";
import { QuoteForm } from "@/components/site/quote-form";
import { QuoteStage } from "@/components/site/quote-stage";
import { Services } from "@/components/site/services";
import { ShopMap } from "@/components/site/shop-map";
import { TryOn } from "@/components/site/try-on";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { scrollScrubScenes, scrollScrubTheme } from "@/scroll-scrub-scenes";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="bm-site">
      <SmoothScroll />
      <header className="bm-nav">
        <a aria-label="BM Wrapz home" className="bm-nav__brand" href="#start">
          <img
            alt="BM Wrapz Automotive Restyling"
            height="103"
            src="/assets/brand/logo.png"
            width="520"
          />
        </a>
        <nav aria-label="Main" className="bm-nav__links">
          <a href="#colors">Colors</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
          <a href="https://www.instagram.com/bmwrapzllc/" rel="noopener" target="_blank">
            Instagram
          </a>
          <a className="bm-pill" href="#quote">
            Get a quote
          </a>
        </nav>
      </header>

      <main>
        <ScrollScrub scenes={scrollScrubScenes} theme={scrollScrubTheme} />

        <section className="bm-block" id="colors">
          <div className="bm-wrap bm-wrap--wide">
            <p className="bm-label">Color preview</p>
            <h2 className="bm-heading">Preview a color.</h2>
            <p className="bm-lede">
              Choose the body style closest to your vehicle, then select any Inozetek film to
              preview it.
            </p>
            <TryOn />
          </div>
        </section>

        <section className="bm-block" id="services">
          <div className="bm-wrap">
            <Services />
          </div>
        </section>

        <section aria-label="Certifications" className="bm-band">
          <div className="bm-wrap bm-band__row">
            <p>Inozetek Certified Installer</p>
            <p>Inozetek Apex Dealer</p>
            <p>280 Martin Ave, Santa Clara</p>
          </div>
        </section>

        <section className="bm-block" id="work">
          <div className="bm-wrap">
            <InstaWall />
          </div>
        </section>

        <section className="bm-block" id="quote">
          <QuoteStage>
            <div className="bm-contact" id="contact">
              <div>
                <p className="bm-label">Get a quote</p>
                <h2 className="bm-heading">Request a quote.</h2>
                <p className="bm-lede">
                  Send your vehicle details and we will follow up with pricing. You can also call or
                  text.
                </p>
              </div>
              <div className="bm-reach">
                <a className="bm-reach__tile" href="tel:+14086060325">
                  <span>Call or text</span>
                  <strong>408-606-0325</strong>
                </a>
                <a className="bm-reach__tile" href="tel:+14089039138">
                  <span>Call or text</span>
                  <strong>408-903-9138</strong>
                </a>
                <a
                  className="bm-reach__tile"
                  href="https://www.instagram.com/bmwrapzllc/"
                  rel="noopener"
                  target="_blank"
                >
                  <span>Instagram</span>
                  <strong>@bmwrapzllc</strong>
                </a>
                <a
                  className="bm-reach__tile"
                  href="https://www.instagram.com/38carmodz/"
                  rel="noopener"
                  target="_blank"
                >
                  <span>Instagram</span>
                  <strong>@38carmodz</strong>
                </a>
              </div>
              <ShopMap />
            </div>
            <QuoteForm />
          </QuoteStage>
        </section>
      </main>

      <footer className="bm-footer">
        <div className="bm-wrap bm-footer__row">
          <span>© 2026 BM Wrapz. All rights reserved.</span>
          <span>
            Engineered by{" "}
            <a href="https://abrockenborough.dev" rel="noopener" target="_blank">
              abrockenborough.dev
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
