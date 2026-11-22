import { useEffect, useMemo, useRef, useState } from "react";

import { WRAP_COLORS } from "./wrap-colors";
import type { WrapColor } from "./wrap-colors";

type Car = { id: string; label: string; model: string; lref: number };

const CARS: Car[] = [
  { id: "sedan", label: "Sedan", lref: 52.94, model: "Audi RS7" },
  { id: "suv", label: "SUV", lref: 52.15, model: "Range Rover" },
  { id: "coupe", label: "Coupe", lref: 54.06, model: "Porsche 911 Turbo S" },
  { id: "truck", label: "Truck", lref: 51.15, model: "RAM TRX" },
];

const W = 1600;
const H = 893;

type Layer = {
  base: Uint8ClampedArray;
  idx: Uint32Array;
  alpha: Float32Array;
  k: Float32Array;
  d: Float32Array;
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "gloss", label: "Gloss" },
  { id: "satin", label: "Satin" },
  { id: "matte", label: "Matte" },
  { id: "metallic", label: "Metallic" },
  { id: "pearl", label: "Pearl" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

const LINES = [
  { id: "all", label: "Everything" },
  { id: "vinyl", label: "Vinyl wrap" },
  { id: "ppf", label: "Color PPF" },
] as const;
type LineId = (typeof LINES)[number]["id"];

const GAMMA = new Uint8ClampedArray(4097);
for (let i = 0; i <= 4096; i++) {
  const v = i / 4096;
  GAMMA[i] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
}

function toLab(hex: string): [number, number, number] {
  const lin = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * lin[0] + 0.3576 * lin[1] + 0.1805 * lin[2]) / 0.95047);
  const y = f(0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]);
  const z = f((0.0193 * lin[0] + 0.1192 * lin[1] + 0.9505 * lin[2]) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

function loadPixels(src: string): Promise<Uint8ClampedArray> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return reject(new Error("no canvas"));
      ctx.drawImage(img, 0, 0, W, H);
      resolve(ctx.getImageData(0, 0, W, H).data);
    };
    img.onerror = () => reject(new Error("image failed"));
    img.src = src;
  });
}

async function loadLayer(car: Car): Promise<Layer> {
  const [base, map] = await Promise.all([
    loadPixels(`/assets/tryon/${car.id}.jpg`),
    loadPixels(`/assets/tryon/${car.id}-map.jpg`),
  ]);
  const hits: number[] = [];
  for (let i = 0; i < W * H; i++) if (map[i * 4 + 2] > 14) hits.push(i);
  const n = hits.length;
  const layer: Layer = {
    alpha: new Float32Array(n),
    base,
    d: new Float32Array(n),
    idx: Uint32Array.from(hits),
    k: new Float32Array(n),
  };
  for (let j = 0; j < n; j++) {
    const p = hits[j] * 4;
    layer.d[j] = (map[p] - 128) / 2.2;
    layer.k[j] = (map[p + 1] / 255) * 1.25;
    layer.alpha[j] = Math.min(1, Math.max(0, (map[p + 2] / 255 - 0.03) / 0.97));
  }
  return layer;
}

const inv = (t: number) => (t > 0.206897 ? t * t * t : 0.128419 * (t - 0.137931));
const clampLin = (v: number) => (v <= 0 ? 0 : v >= 1 ? 4096 : (v * 4096) | 0);

function paint(ctx: CanvasRenderingContext2D, layer: Layer, color: WrapColor) {
  const out = new ImageData(new Uint8ClampedArray(layer.base), W, H);
  const px = out.data;
  const [lt, at, bt] = toLab(color.hex);
  const gloss = color.finish === "gloss" ? 1 : color.finish === "satin" ? 0.55 : 0.3;
  const contrast =
    (color.finish === "gloss" ? 1.1 : color.finish === "satin" ? 1 : 0.9) *
    (color.effect === "solid" ? 1 : 1.06);
  const { idx, alpha, k, d } = layer;
  for (let j = 0; j < idx.length; j++) {
    const dd = d[j] > 0 ? d[j] * gloss : d[j];
    let l = lt + dd * contrast;
    l = l < 0 ? 0 : l > 100 ? 100 : l;
    const fy = (l + 16) / 116;
    const x = 0.95047 * inv(fy + (at * k[j]) / 500);
    const y = inv(fy);
    const z = 1.08883 * inv(fy - (bt * k[j]) / 200);
    const r = GAMMA[clampLin(3.2406 * x - 1.5372 * y - 0.4986 * z)];
    const g = GAMMA[clampLin(-0.9689 * x + 1.8758 * y + 0.0415 * z)];
    const b = GAMMA[clampLin(0.0557 * x - 0.204 * y + 1.057 * z)];
    const a = alpha[j];
    const p = idx[j] * 4;
    px[p] = px[p] + (r - px[p]) * a;
    px[p + 1] = px[p + 1] + (g - px[p + 1]) * a;
    px[p + 2] = px[p + 2] + (b - px[p + 2]) * a;
  }
  ctx.putImageData(out, 0, 0);
}

const finishLabel = (c: WrapColor) =>
  `${c.finish[0].toUpperCase()}${c.finish.slice(1)}${c.effect === "solid" ? "" : ` ${c.effect}`}`;

export function TryOn() {
  const [car, setCar] = useState<Car>(CARS[0]);
  const [color, setColor] = useState<WrapColor>(
    () => WRAP_COLORS.find((c) => c.code === "SG006") ?? WRAP_COLORS[0],
  );
  const [line, setLine] = useState<LineId>("all");
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const underRef = useRef<HTMLCanvasElement>(null);
  const cache = useRef(new Map<string, Promise<Layer>>());
  const painted = useRef(false);

  useEffect(() => {
    let live = true;
    let job = cache.current.get(car.id);
    if (!job) {
      job = loadLayer(car);
      cache.current.set(car.id, job);
      setState("loading");
    }
    job
      .then((layer) => {
        const canvas = canvasRef.current;
        const under = underRef.current;
        const ctx = canvas?.getContext("2d");
        if (!live || !canvas || !under || !ctx) return;
        if (painted.current) under.getContext("2d")?.drawImage(canvas, 0, 0);
        paint(ctx, layer, color);
        setState("ready");
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (painted.current && !calm && typeof canvas.animate === "function") {
          canvas.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
            duration: 650,
            easing: "cubic-bezier(0.6, 0, 0.2, 1)",
          });
        }
        painted.current = true;
      })
      .catch(() => {
        cache.current.delete(car.id);
        if (live) setState("error");
      });
    return () => {
      live = false;
    };
  }, [car, color]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WRAP_COLORS.filter((c) => {
      if (line !== "all" && c.line !== line) return false;
      if (filter === "metallic" || filter === "pearl") {
        if (c.effect !== filter) return false;
      } else if (filter !== "all" && c.finish !== filter) return false;
      return !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
    });
  }, [line, filter, query]);

  function sendToQuote() {
    const film = color.line === "ppf" ? "color PPF" : "vinyl";
    window.dispatchEvent(
      new CustomEvent("bm:film", {
        detail: {
          line: color.line,
          note: `Film: Inozetek ${color.code} ${color.name} (${finishLabel(color).toLowerCase()} ${film}). Previewed on the ${car.label.toLowerCase()}.`,
        },
      }),
    );
  }

  return (
    <div className="bm-try">
      <div className="bm-try__left">
        <div aria-label="Body style" className="bm-try__tabs" role="tablist">
          {CARS.map((c) => (
            <button
              aria-selected={c.id === car.id}
              className="bm-try__tab"
              key={c.id}
              onClick={() => setCar(c)}
              role="tab"
              type="button"
            >
              <strong>{c.label}</strong>
              <span>{c.model}</span>
            </button>
          ))}
        </div>
        <div className="bm-try__stage" data-state={state}>
          <canvas aria-hidden="true" height={H} ref={underRef} width={W} />
          <canvas
            aria-label={`${car.model} in ${color.name}`}
            height={H}
            ref={canvasRef}
            role="img"
            width={W}
          />
          <p className="bm-try__chip">
            <i style={{ background: color.hex }} />
            <span>
              <strong>{color.name}</strong>
              <em>
                {color.code} · {finishLabel(color)} · {color.line === "ppf" ? "Color PPF" : "Vinyl"}
              </em>
            </span>
          </p>
          {state !== "ready" ? (
            <p className="bm-try__wait">
              {state === "error"
                ? "The preview could not be loaded. Please reload the page."
                : "Loading preview..."}
            </p>
          ) : null}
        </div>
        <p className="bm-try__fine">
          {color.special
            ? "Color-shift and carbon fiber films are shown in their base tone. Physical samples are available at the shop."
            : "On-screen preview of Inozetek film. Colors vary by display. Physical samples are available at the shop."}
        </p>
      </div>

      <div className="bm-try__panel">
        <div className="bm-try__row">
          {LINES.map((l) => (
            <button
              aria-pressed={line === l.id}
              key={l.id}
              onClick={() => setLine(l.id)}
              type="button"
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="bm-try__row bm-try__row--small">
          {FILTERS.map((f) => (
            <button
              aria-pressed={filter === f.id}
              key={f.id}
              onClick={() => setFilter(f.id)}
              type="button"
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="bm-try__search">
          <span className="bm-label">Search</span>
          <input
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Color name or code"
            type="search"
            value={query}
          />
        </label>
        <p className="bm-label bm-try__count">
          {shown.length} of {WRAP_COLORS.length} films
        </p>
        <div className="bm-try__grid" data-lenis-prevent>
          {shown.map((c) => (
            <button
              aria-label={`${c.name}, ${finishLabel(c)}`}
              aria-pressed={c.code === color.code}
              className="bm-try__sw"
              data-finish={c.finish}
              key={c.code}
              onClick={() => setColor(c)}
              style={{ background: c.hex }}
              title={`${c.name} · ${c.code}`}
              type="button"
            />
          ))}
          {shown.length === 0 ? (
            <p className="bm-try__none">No films match. Try clearing the search or filters.</p>
          ) : null}
        </div>
        <a className="bm-slab bm-try__cta" href="#quote" onClick={sendToQuote}>
          <span>Request a quote</span>
        </a>
      </div>
    </div>
  );
}
