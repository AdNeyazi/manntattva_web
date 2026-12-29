import type { ContentStatus, EventKind, EventMode } from "../api";

export const EVENT_KINDS: { id: EventKind; label: string }[] = [
  { id: "workshop", label: "Workshop" },
  { id: "webinar", label: "Webinar" },
  { id: "retreat", label: "Retreat" },
  { id: "festival", label: "Festival" },
];

export const EVENT_MODES: { id: EventMode; label: string }[] = [
  { id: "online", label: "Online" },
  { id: "offline", label: "In person" },
  { id: "hybrid", label: "Hybrid" },
];

export function statusLabel(status: ContentStatus): string {
  if (status === "pending") return "Awaiting approval";
  if (status === "published") return "Live";
  if (status === "rejected") return "Needs revision";
  return "Draft";
}

export function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatEventDuration(startsAt: string, endsAt: string): string {
  const ms = new Date(endsAt).getTime() - new Date(startsAt).getTime();
  if (!Number.isFinite(ms) || ms <= 0) return "";
  const totalMinutes = Math.round(ms / 60_000);
  if (totalMinutes < 60) return totalMinutes === 1 ? "1 min" : `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours < 24) {
    if (minutes === 0) return hours === 1 ? "1 hour" : `${hours} hours`;
    return `${hours}h ${minutes}m`;
  }
  const days = Math.round(hours / 24);
  return days === 1 ? "1 day" : `${days} days`;
}

export function bodyParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function toLocalInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(value: string): string {
  return new Date(value).toISOString();
}
