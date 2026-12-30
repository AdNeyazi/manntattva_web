import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api, errorMessages, type PublicEvent } from "../api";
import { EventCoverArt } from "../components/EventCoverArt";
import { EventRegistrationForm } from "../components/EventRegistrationForm";
import {
  EVENT_KINDS,
  EVENT_MODES,
  bodyParagraphs,
  formatEventDuration,
  formatWhen,
} from "../lib/content";
import "./Content.css";

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function EventDetail() {
  const { slug = "" } = useParams();
  const location = useLocation();
  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);

  useEffect(() => {
    api.events.get(slug)
      .then((d) => setEvent(d.event))
      .catch((err) => setError(errorMessages(err, "Event not found")[0]));
  }, [slug]);

  useEffect(() => {
    const state = location.state as { openRegister?: boolean } | null;
    if (state?.openRegister) setRegisterOpen(true);
  }, [location.state]);

  useEffect(() => {
    if (!registerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRegisterOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [registerOpen]);

  if (error) {
    return (
      <div className="page container">
        <p className="form-error" role="alert">{error}</p>
        <Link to="/events">← All events</Link>
      </div>
    );
  }
  if (!event) return <p className="center-note">Loading…</p>;

  const kind = EVENT_KINDS.find((k) => k.id === event.kind)?.label;
  const mode = EVENT_MODES.find((k) => k.id === event.mode)?.label;
  const fee = event.fee_rupees ?? 0;
  const duration = formatEventDuration(event.starts_at, event.ends_at);
  const paragraphs = bodyParagraphs(event.body);

  return (
    <div className="event-detail-page">
      <header className="event-detail-hero">
        <div className="event-detail-hero__split">
          <div className="event-detail-hero__copy">
            <Link className="event-detail-hero__back" to="/events">← All events</Link>
            <div className="event-detail__pills">
              <span className="status-pill status-pill--hero">{kind}</span>
              <span className="status-pill status-pill--hero">{mode}</span>
              {event.registration_open && (
                <span className="status-pill status-pill--hero status-pill--published">Open to register</span>
              )}
            </div>
            <h1>{event.title}</h1>
            <p className="event-detail-hero__excerpt">{event.excerpt}</p>
          </div>
          <EventCoverArt
            kind={event.kind}
            mode={event.mode}
            imageUrl={event.cover_image_url}
            className="event-detail-hero__visual"
          />
        </div>
      </header>

      <div className="page container event-detail">
        <div className="event-detail__layout">
          <article className="event-detail__main">
            <ul className="event-detail-highlights">
              <li>
                <span className="event-detail-highlights__label">When</span>
                <strong>{formatWhen(event.starts_at)}</strong>
                {duration && <small>Duration · {duration}</small>}
              </li>
              <li>
                <span className="event-detail-highlights__label">Format</span>
                <strong>{mode}</strong>
                <small>{event.location || (event.mode === "online" ? "Online session" : "Details from your host")}</small>
              </li>
              <li>
                <span className="event-detail-highlights__label">Fee</span>
                <strong>{fee > 0 ? `₹${fee}` : "Free"}</strong>
                <small>{fee > 0 ? "Pay via UPI when you register" : "No ticket required"}</small>
              </li>
            </ul>

            <section className="event-detail__about">
              <h2>About this event</h2>
              <div className="prose-block event-detail__prose">
                {paragraphs.length > 0
                  ? paragraphs.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)
                  : <p>{event.body}</p>}
              </div>
            </section>

            <section className="event-detail__host">
              <h2>Your host</h2>
              <Link className="event-detail__host-card event-detail__host-card--large" to={`/counsellors/${event.author.slug}`}>
                {event.author.photo_url ? (
                  <img src={event.author.photo_url} alt="" />
                ) : (
                  <span className="blog-card__initials" aria-hidden="true">{initials(event.author.full_name)}</span>
                )}
                <span>
                  <strong>{event.author.full_name}</strong>
                  {event.author.is_verified && <span className="blog-card__verified">Verified counsellor</span>}
                  <span className="event-detail__host-cta">View profile →</span>
                </span>
              </Link>
            </section>
          </article>

          <aside className="event-detail__aside">
            <div className="event-register-panel">
              {event.registration_open ? (
                <>
                  <p className="event-register-panel__label">Registration</p>
                  <p className="event-register-panel__fee">
                    {fee > 0 ? <>₹{fee}</> : <>Free</>}
                  </p>
                  <p className="event-register-panel__when">{formatWhen(event.starts_at)}</p>
                  <p className="event-register-panel__note">
                    {fee > 0
                      ? "Pay via UPI and upload your screenshot on the next step."
                      : "A few details and you are in."}
                  </p>
                  <button
                    type="button"
                    className="btn btn-gold btn-block"
                    onClick={() => setRegisterOpen(true)}
                  >
                    Register now
                  </button>
                </>
              ) : (
                <>
                  <p className="event-register-panel__label">Registration</p>
                  <p className="event-register-panel__fee" style={{ fontSize: "1.6rem" }}>Closed</p>
                  <p className="event-register-panel__note">
                    This event is not taking new registrations right now.
                  </p>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>

      {registerOpen && event.registration_open && (
        <div
          className="admin-modal event-register-modal"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRegisterOpen(false);
          }}
        >
          <div
            className="admin-modal__dialog admin-modal__dialog--register"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-register-title"
          >
            <EventRegistrationForm event={event} onClose={() => setRegisterOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}