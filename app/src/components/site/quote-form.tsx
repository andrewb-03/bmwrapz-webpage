import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

const ENDPOINT = "https://formspree.io/f/mqejjynl";
const YEARS = Array.from({ length: 2027 - 1980 }, (_, i) => String(2026 - i));

type Status = "idle" | "sending" | "sent" | "error" | "missing";

const MESSAGES: Record<Status, string> = {
  error: "Your request could not be sent. Please call or text 408-606-0325.",
  idle: "",
  missing: "Please enter your name and phone number.",
  sending: "Sending...",
  sent: "Request sent.",
};

export function QuoteForm() {
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    function onFilm(event: Event) {
      const form = formRef.current;
      const detail = (event as CustomEvent<{ line: string; note: string }>).detail;
      if (!form || !detail) return;
      const notes = form.elements.namedItem("notes");
      if (notes instanceof HTMLTextAreaElement) {
        const rest = notes.value
          .split("\n")
          .filter((row) => row && !row.startsWith("Film: "))
          .join("\n");
        notes.value = rest ? `${detail.note}\n${rest}` : detail.note;
      }
      const want = detail.line === "ppf" ? "PPF" : "Vinyl Wrap";
      form.querySelectorAll<HTMLInputElement>('input[name="service"]').forEach((box) => {
        box.checked = box.value === want;
      });
    }
    window.addEventListener("bm:film", onFilm);
    return () => window.removeEventListener("bm:film", onFilm);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    if (!name || !phone) {
      setStatus("missing");
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch(ENDPOINT, {
        body: data,
        headers: { Accept: "application/json" },
        method: "POST",
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      setStatus("idle");
      window.dispatchEvent(new Event("bm:sent"));
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="bm-form" noValidate onSubmit={onSubmit} ref={formRef}>
      <input name="_subject" type="hidden" value="New inquiry from BM Wrapz website" />
      <label className="bm-field bm-field--half">
        <span>Full name</span>
        <input autoComplete="name" name="name" required />
      </label>
      <label className="bm-field bm-field--half">
        <span>Phone</span>
        <input autoComplete="tel" inputMode="tel" name="phone" required type="tel" />
      </label>
      <label className="bm-field">
        <span>Email</span>
        <input autoComplete="email" name="email" type="email" />
      </label>
      <label className="bm-field bm-field--third">
        <span>Year</span>
        <select defaultValue="" name="vehicle_year">
          <option value="">Year</option>
          {YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </label>
      <label className="bm-field bm-field--third">
        <span>Make</span>
        <input name="vehicle_make" placeholder="BMW" />
      </label>
      <label className="bm-field bm-field--third">
        <span>Model</span>
        <input name="vehicle_model" placeholder="M3 Competition" />
      </label>
      <fieldset className="bm-field bm-choice">
        <legend>Service</legend>
        <div className="bm-seg">
          <label>
            <input defaultChecked name="service" type="checkbox" value="Vinyl Wrap" />
            <span>Vinyl Wrap</span>
          </label>
          <label>
            <input name="service" type="checkbox" value="PPF" />
            <span>PPF</span>
          </label>
        </div>
      </fieldset>
      <fieldset className="bm-field bm-choice">
        <legend>Reach me by</legend>
        <div className="bm-seg">
          <label>
            <input defaultChecked name="contact_preference" type="radio" value="Text Me" />
            <span>Text Me</span>
          </label>
          <label>
            <input name="contact_preference" type="radio" value="Call Me Back" />
            <span>Call Me Back</span>
          </label>
        </div>
      </fieldset>
      <label className="bm-field">
        <span>Notes</span>
        <textarea name="notes" placeholder="Color, finish, timeline or other details" rows={3} />
      </label>
      <button className="bm-submit" disabled={status === "sending"} type="submit">
        <span>Send quote request</span>
        <i aria-hidden="true" />
      </button>
      <p aria-live="polite" className="bm-form-status" role="status">
        {MESSAGES[status]}
      </p>
    </form>
  );
}
