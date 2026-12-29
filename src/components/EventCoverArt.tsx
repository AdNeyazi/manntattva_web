import type { EventKind, EventMode } from "../api";
import { EVENT_KINDS, EVENT_MODES } from "../lib/content";

function kindLabel(kind: EventKind) {
  return EVENT_KINDS.find((k) => k.id === kind)?.label ?? kind;
}

function modeLabel(mode: EventMode) {
  return EVENT_MODES.find((k) => k.id === mode)?.label ?? mode;
}

export function EventCoverArt({
  kind,
  mode,
  imageUrl,
  className = "",
}: {
  kind: EventKind;
  mode: EventMode;
  imageUrl?: string | null;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`event-card__cover event-card__cover--photo ${className}`.trim()}>
        <img className="event-card__image" src={imageUrl} alt="" loading="lazy" />
        <span className="event-card__cover-label">
          {kindLabel(kind)} · {modeLabel(mode)}
        </span>
      </div>
    );
  }

  return (
    <div className={`event-card__cover ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 640 360" focusable="false">
        <circle className="event-card__glow" cx="470" cy="96" r="78" />
        <path className="event-card__hill event-card__hill--back" d="M0 286 150 168l118 92 124-108 248 166v42H0z" />
        <path className="event-card__hill event-card__hill--front" d="m0 290 132-52 128 68 118-64 262 70v48H0z" />
        <rect className="event-card__frame" x="214" y="92" width="168" height="148" rx="22" />
        <rect className="event-card__frame-top" x="214" y="92" width="168" height="38" rx="22" />
        <circle className="event-card__dot" cx="246" cy="111" r="5" />
        <circle className="event-card__dot" cx="270" cy="111" r="5" />
        <circle className="event-card__dot" cx="294" cy="111" r="5" />
        <text className="event-card__cal-day" x="298" y="188" textAnchor="middle">✦</text>
      </svg>
      <span className="event-card__cover-label">
        {kindLabel(kind)} · {modeLabel(mode)}
      </span>
    </div>
  );
}