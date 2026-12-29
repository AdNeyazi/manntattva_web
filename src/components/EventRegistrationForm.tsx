import { useState, type ChangeEvent, type FormEvent } from "react";
import { api, errorMessages, type PublicEvent } from "../api";
import { EVENT_KINDS, formatWhen } from "../lib/content";

const MAX_SCREENSHOT_BYTES = 10 * 1024 * 1024;

interface Fields {
  name: string;
  email: string;
  phone: string;
  class_name: string;
  school_name: string;
  website: string;
}

const EMPTY: Fields = {
  name: "",
  email: "",
  phone: "",
  class_name: "",
  school_name: "",
  website: "",
};

export function EventRegistrationForm({
  event,
  onClose,
}: {
  event: PublicEvent;
  onClose: () => void;
}) {
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const fee = event.fee_rupees ?? 0;
  const kindLabel = EVENT_KINDS.find((k) => k.id === event.kind)?.label ?? event.kind;

  const setField = (key: keyof Fields) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm((current) => ({ ...current, [key]: e.target.value }));
  };

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    if (picked && picked.size > MAX_SCREENSHOT_BYTES) {
      setErrors(["The screenshot must be 10 MB or smaller"]);
      e.target.value = "";
      setFile(null);
      return;
    }
    setErrors([]);
    setFile(picked);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors([]);
    if (fee > 0 && !file) {
      setErrors(["Please upload your payment screenshot"]);
      return;
    }

    const data = new FormData();
    data.append("registration[name]", form.name);
    data.append("registration[email]", form.email);
    data.append("registration[phone]", form.phone);
    data.append("registration[class_name]", form.class_name);
    data.append("registration[school_name]", form.school_name);
    if (file) data.append("registration[payment_screenshot]", file);
    data.append("website", form.website);

    setBusy(true);
    try {
      await api.events.register(event.slug, data);
      setDone(true);
    } catch (err) {
      setErrors(errorMessages(err, "Could not submit your registration"));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="event-register-modal__shell">
        <div className="event-register-modal__success">
          <div className="event-register-modal__success-icon" aria-hidden="true">✓</div>
          <p className="event-register-modal__eyebrow">You’re registered</p>
          <h2 id="event-register-title">Thank you!</h2>
          <p>We have received your registration for <strong>{event.title}</strong>.</p>
          {fee > 0 && <p className="event-register-modal__success-note">Our team will verify your payment and confirm your place.</p>}
          <button type="button" className="btn btn-gold btn-block" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="event-register-modal__shell">
      <header className="event-register-modal__hero">
        <button type="button" className="event-register-modal__close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <span className="event-register-modal__eyebrow">{kindLabel} · Registration</span>
        <h2 id="event-register-title">Reserve your spot</h2>
        <p className="event-register-modal__event-title">{event.title}</p>
        <div className="event-register-modal__chips">
          <span className="event-register-modal__chip">{formatWhen(event.starts_at)}</span>
          <span className="event-register-modal__chip event-register-modal__chip--fee">
            {fee > 0 ? `₹${fee}` : "Free entry"}
          </span>
        </div>
      </header>

      <div className="event-register-modal__body">
        <form className="form event-register-form event-register-form--modal" onSubmit={onSubmit}>
          {errors.length > 0 && (
            <div className="form-error" role="alert">
              {errors.map((message, index) => <div key={`${index}-${message}`}>{message}</div>)}
            </div>
          )}

          <fieldset className="event-register-form__group event-register-form__group--card">
            <legend>Your details</legend>
            <label>
              Full name
              <input name="name" autoComplete="name" value={form.name} onChange={setField("name")} required maxLength={100} placeholder="As you’d like us to know you" />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" value={form.email} onChange={setField("email")} required maxLength={160} placeholder="you@example.com" />
            </label>
            <label>
              Contact number
              <input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={setField("phone")} required minLength={10} maxLength={18} placeholder="10–15 digit mobile number" />
            </label>
            <div className="event-register-form__row">
              <label>
                Class <span className="optional">optional</span>
                <input name="class_name" value={form.class_name} onChange={setField("class_name")} maxLength={50} placeholder="e.g. Class 12" />
              </label>
              <label>
                School <span className="optional">optional</span>
                <input name="school_name" value={form.school_name} onChange={setField("school_name")} maxLength={150} placeholder="School or college" />
              </label>
            </div>
          </fieldset>

          <label className="hp-field" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={setField("website")} />
          </label>

          {fee > 0 && (
            <fieldset className="event-register-form__group event-register-form__group--card event-register-form__group--payment">
              <legend>Payment</legend>
              {(event.payment_qr_url || event.upi_id) && (
                <section className="pay-box pay-box--modal" aria-label="Payment instructions">
                  <div className="pay-box__amount">₹{fee}</div>
                  <p>Scan and pay with UPI, then upload your screenshot.</p>
                  {event.payment_qr_url && (
                    <img className="pay-box__qr" src={event.payment_qr_url} alt="Event payment QR code" />
                  )}
                  {event.upi_id && <p className="pay-box__upi">{event.upi_id}</p>}
                </section>
              )}
              <label className="file-field">
                Payment screenshot
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} required />
                <small>{file ? file.name : "JPEG, PNG or WebP · up to 10 MB"}</small>
              </label>
            </fieldset>
          )}

          <div className="event-register-modal__actions">
            <button type="button" className="btn btn-line" disabled={busy} onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-gold" disabled={busy}>
              {busy ? "Submitting…" : fee > 0 ? `Confirm · ₹${fee}` : "Confirm registration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}