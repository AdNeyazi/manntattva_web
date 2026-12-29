import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { api, errorMessages, type PublicEvent } from "../api";
import { EventCoverArt } from "../components/EventCoverArt";
import "./Content.css";

const EVENT_DATE = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const EVENT_TIME = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
});

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function Events() {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [result, setResult] = useState<{ tab: string; events: PublicEvent[] | null; error: string | null } | null>(null);
  const current = result?.tab === tab ? result : null;
  const items = current?.events ?? null;
  const error = current?.error ?? null;

  useEffect(() => {
    let cancelled = false;
    api.events.list(tab)
      .then((d) => { if (!cancelled) setResult({ tab, events: d.events, error: null }); })
      .catch((err) => {
        if (!cancelled) setResult({ tab, events: null, error: errorMessages(err, "Could not load events")[0] });
      });
    return () => { cancelled = true; };
  }, [tab]);

  return (
    <div className="page container events-page">
      <header className="page-head page-head--center">
        <span className="eyebrow eyebrow--light">Gatherings</span>
        <h1>Workshops, webinars and retreats</h1>
        <p>Events listed here have been approved by the Manntattva admin team.</p>
      </header>

      <div className="event-tabs" role="tablist" aria-label="Event timing">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "upcoming"}
          className={`btn btn-sm ${tab === "upcoming" ? "btn-gold" : "btn-line"}`}
          onClick={() => setTab("upcoming")}
        >
          Upcoming
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "past"}
          className={`btn btn-sm ${tab === "past" ? "btn-gold" : "btn-line"}`}
          onClick={() => setTab("past")}
        >
          Past
        </button>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      {items === null && !error && <p className="muted-center">Loading…</p>}
      {items && items.length === 0 && <p className="empty-state">No {tab} events yet.</p>}

      {items && items.length > 0 && (
        <div className="event-card-grid">
          {items.map((event, index) => {
            const starts = new Date(event.starts_at);
            const fee = event.fee_rupees ?? 0;
            return (
              <Link
                className="content-card content-card--event"
                key={event.id}
                to={`/events/${event.slug}`}
                style={{ "--card-index": index } as CSSProperties}
              >
                <EventCoverArt kind={event.kind} mode={event.mode} imageUrl={event.cover_image_url} />
                <div className="event-card__body">
                  <div className="event-card__date">
                    {EVENT_DATE.format(starts)}
                    <span aria-hidden="true"> · </span>
                    {EVENT_TIME.format(starts)}
                  </div>
                  <h2>{event.title}</h2>
                  <p className="event-card__excerpt">{event.excerpt}</p>
                  <div className="event-card__footer">
                    <span className="blog-card__author">
                      {event.author.photo_url ? (
                        <img src={event.author.photo_url} alt="" loading="lazy" />
                      ) : (
                        <span className="blog-card__initials" aria-hidden="true">{initials(event.author.full_name)}</span>
                      )}
                      <span className="blog-card__author-name">
                        <span>{event.author.full_name}</span>
                        {event.author.is_verified && <span className="blog-card__verified">Verified counsellor</span>}
                      </span>
                    </span>
                    <span className="event-card__cta">
                      {event.registration_open
                        ? (fee > 0 ? `Register · ₹${fee}` : "Register")
                        : "View details"}
                      <span aria-hidden="true"> →</span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}