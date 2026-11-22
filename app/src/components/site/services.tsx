import { FilmStage } from "./film-stage";
import type { FilmKind } from "./film-stage";

type Service = {
  kind: FilmKind;
  kicker: string;
  name: string;
  body: string;
  best: string;
  upper: string;
  lower: string;
  note: string;
};

const SERVICES: Service[] = [
  {
    best: "Best for: a full color change without repainting.",
    body: "A colored film applied over the factory paint. It changes the color and finish of the vehicle and can be removed later.",
    kicker: "Color change",
    kind: "vinyl",
    lower: "Factory paint",
    name: "Vinyl wrap",
    note: "Shown in Inozetek Citrus Yellow",
    upper: "Color film",
  },
  {
    best: "Best for: protecting the existing paint.",
    body: "A clear, thicker film that is nearly invisible once installed. It protects the paint from rock chips, bug splatter and minor abrasions.",
    kicker: "Protection",
    kind: "ppf",
    lower: "Factory paint",
    name: "PPF",
    note: "Protects against rock chips",
    upper: "Clear film",
  },
  {
    best: "Best for: a color change with added protection.",
    body: "Paint protection film in a color. It changes the look of the vehicle and adds the protection of PPF in a single layer.",
    kicker: "Color and protection",
    kind: "colorppf",
    lower: "Factory paint",
    name: "Colored PPF",
    note: "Shown in Inozetek Metallic Turquoise Blue",
    upper: "Colored PPF",
  },
  {
    best: "Best for: accents and fleet vehicles.",
    body: "Film applied to selected panels, including accent roofs, racing stripes, hood wraps and commercial fleet graphics.",
    kicker: "Accents and fleets",
    kind: "partial",
    lower: "Roof or hood only",
    name: "Custom and partial",
    note: "Stripes shown in Inozetek Cochineal",
    upper: "Stripes",
  },
];

export function Services() {
  return (
    <>
      <div className="bm-svc-head">
        <div>
          <p className="bm-label">What we install</p>
          <h2 className="bm-heading">Our services.</h2>
        </div>
        <p className="bm-lede">
          Each example shows how the film sits over the paint. Drag to rotate.
        </p>
      </div>
      <div className="bm-svc">
        {SERVICES.map((service, index) => (
          <article className="bm-svc__card" key={service.kind}>
            <div className="bm-svc__stage">
              <FilmStage
                kind={service.kind}
                label={`3D example of ${service.name}: ${service.upper.toLowerCase()} lifting off ${service.lower.toLowerCase()}`}
              />
              <span className="bm-svc__num">0{index + 1}</span>
              <span className="bm-svc__tag bm-svc__tag--upper">{service.upper}</span>
              <span className="bm-svc__tag bm-svc__tag--lower">{service.lower}</span>
              <span className="bm-svc__note">{service.note}</span>
            </div>
            <div className="bm-svc__text">
              <p className="bm-label">{service.kicker}</p>
              <h3>{service.name}</h3>
              <p>{service.body}</p>
              <p className="bm-svc__best">{service.best}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="bm-svc-foot">
        <p>Not sure which service fits? Send us your vehicle details and we will recommend one.</p>
        <a className="bm-slab" href="#quote">
          <span>Get a quote</span>
        </a>
      </div>
    </>
  );
}
