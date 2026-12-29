import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  api,
  errorMessages,
  type AdminEventRegistration,
  type ContentStatus,
  type CounsellorAdmin,
  type EventInput,
  type EventRegistrationStatus,
  type OwnerEvent,
} from "../../api";
import {
  EVENT_KINDS,
  EVENT_MODES,
  formatWhen,
  fromLocalInput,
  statusLabel,
  toLocalInput,
} from "../../lib/content";
import "../Content.css";

type Tab = "events" | "registrations";

function defaultTimes(): Pick<EventInput, "starts_at" | "ends_at"> {
  const start = new Date();
  start.setDate(start.getDate() + 7);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start);
  end.setHours(12, 0, 0, 0);
  return { starts_at: start.toISOString(), ends_at: end.toISOString() };
}

const EMPTY_EVENT: EventInput = {
  title: "",
  excerpt: "",
  body: "",
  kind: "workshop",
  mode: "online",
  location: "",
  meeting_url: "",
  ...defaultTimes(),
};

type EventFormModal = "create" | OwnerEvent;

function eventToInput(event: OwnerEvent): EventInput {
  return {
    title: event.title,
    excerpt: event.excerpt ?? "",
    body: event.body,
    kind: event.kind,
    mode: event.mode,
    location: event.location ?? "",
    meeting_url: event.meeting_url ?? "",
    starts_at: event.starts_at,
    ends_at: event.ends_at,
  };
}

function hostCounsellorId(event: OwnerEvent, counsellors: CounsellorAdmin[]): number | "" {
  if (event.counsellor_id) return event.counsellor_id;
  return counsellors.find((c) => c.slug === event.author.slug)?.id ?? "";
}

function AdminEventForm({
  target,
  counsellors,
  onSaved,
  onCancel,
}: {
  target: EventFormModal;
  counsellors: CounsellorAdmin[];
  onSaved: (event: OwnerEvent) => void;
  onCancel: () => void;
}) {
  const isCreate = target === "create";
  const editing = isCreate ? null : target;

  const [form, setForm] = useState<EventInput>(() =>
    editing ? eventToInput(editing) : { ...EMPTY_EVENT, ...defaultTimes() },
  );
  const [counsellorId, setCounsellorId] = useState<number | "">(() =>
    editing ? hostCounsellorId(editing, counsellors) : "",
  );
  const [publishNow, setPublishNow] = useState(isCreate);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [currentCoverUrl, setCurrentCoverUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (target === "create") {
      setForm({ ...EMPTY_EVENT, ...defaultTimes() });
      setCounsellorId("");
      setPublishNow(true);
      setCoverFile(null);
      setCurrentCoverUrl(null);
    } else {
      setForm(eventToInput(target));
      setCounsellorId(hostCounsellorId(target, counsellors));
      setPublishNow(false);
      setCoverFile(null);
      setCurrentCoverUrl(target.cover_image_url ?? null);
    }
    setErrors([]);
  }, [target, counsellors]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (counsellorId === "") {
      setErrors(["Choose a counsellor to host this event"]);
      return;
    }
    setBusy(true);
    setErrors([]);
    try {
      const payload = {
        ...form,
        counsellor_id: counsellorId,
        ...(coverFile ? { cover_image: coverFile } : {}),
      };
      let item: OwnerEvent;
      if (isCreate) {
        ({ item } = await api.admin.events.create(payload));
        if (publishNow) {
          ({ item } = await api.admin.events.approve(item.id));
        }
      } else {
        ({ item } = await api.admin.events.update(target.id, payload));
      }
      onSaved(item);
    } catch (err) {
      setErrors(errorMessages(err, isCreate ? "Could not create the event" : "Could not save changes"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={(e) => void onSubmit(e)}>
      <p className="admin-form-hint" style={{ marginTop: 0 }}>
        {isCreate
          ? "Events are hosted under a counsellor. Publish now to make it public immediately."
          : "Update details for this event. Registration settings are saved separately below the event card."}
      </p>
      {errors.length > 0 && (
        <div className="form-error" role="alert">{errors.map((m) => <div key={m}>{m}</div>)}</div>
      )}
      <div className="admin-grid">
        <label>
          Host counsellor
          <select
            required
            value={counsellorId}
            onChange={(e) => setCounsellorId(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Select counsellor…</option>
            {counsellors.map((c) => (
              <option key={c.id} value={c.id}>{c.full_name}</option>
            ))}
          </select>
        </label>
        <label>
          Title
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label>
          Short summary
          <textarea
            rows={2}
            maxLength={280}
            placeholder="One or two lines shown on the event page hero"
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          />
        </label>
        <fieldset className="blog-cover-field">
          <legend>Cover image</legend>
          {currentCoverUrl && !coverFile && (
            <img className="blog-cover-preview" src={currentCoverUrl} alt="Current event cover" />
          )}
          <label>
            {coverFile ? `Selected: ${coverFile.name}` : currentCoverUrl ? "Choose a new cover image" : "Choose a cover image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </fieldset>
        <label>
          Type
          <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as EventInput["kind"] })}>
            {EVENT_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
        <label>
          Mode
          <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as EventInput["mode"] })}>
            {EVENT_MODES.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
        <label>
          Starts
          <input
            type="datetime-local"
            required
            value={toLocalInput(form.starts_at)}
            onChange={(e) => setForm({ ...form, starts_at: fromLocalInput(e.target.value) })}
          />
        </label>
        <label>
          Ends
          <input
            type="datetime-local"
            required
            value={toLocalInput(form.ends_at)}
            onChange={(e) => setForm({ ...form, ends_at: fromLocalInput(e.target.value) })}
          />
        </label>
        {(form.mode === "offline" || form.mode === "hybrid") && (
          <label>
            Venue / location
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </label>
        )}
        {(form.mode === "online" || form.mode === "hybrid") && (
          <label>
            Meeting URL
            <input
              type="url"
              placeholder="https://"
              value={form.meeting_url}
              onChange={(e) => setForm({ ...form, meeting_url: e.target.value })}
            />
          </label>
        )}
      </div>
      <label>
        Description
        <textarea required rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      </label>
      {isCreate && (
        <label className="admin-check">
          <input type="checkbox" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} />
          Publish immediately
        </label>
      )}
      <div className="content-actions">
        <button type="submit" className="btn btn-gold" disabled={busy || counsellors.length === 0}>
          {busy ? "Saving…" : isCreate ? "Create event" : "Save changes"}
        </button>
        <button type="button" className="btn btn-line" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function RegistrationSettings({
  event,
  onSaved,
}: {
  event: OwnerEvent;
  onSaved: (event: OwnerEvent) => void;
}) {
  const [open, setOpen] = useState(event.registration_open);
  const [fee, setFee] = useState<number | "">(event.fee_rupees ?? "");
  const [upi, setUpi] = useState(event.upi_id ?? "");
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setErrors([]);
    try {
      let item = event;
      if (qrFile) {
        ({ item } = await api.admin.events.uploadPaymentQr(event.id, qrFile));
        setQrFile(null);
      }
      ({ item } = await api.admin.events.registrationSettings(event.id, {
        registration_open: open,
        fee_rupees: fee,
        upi_id: upi,
      }));
      onSaved(item);
    } catch (err) {
      setErrors(errorMessages(err, "Could not update registration settings"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-event-reg">
      <h4>Registration settings</h4>
      {errors.length > 0 && (
        <div className="form-error" role="alert">{errors.map((m) => <div key={m}>{m}</div>)}</div>
      )}
      <div className="admin-grid admin-grid--compact">
        <label className="admin-check">
          <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />
          Accept registrations
        </label>
        <label>
          Fee (₹)
          <input
            type="number"
            min={0}
            value={fee}
            onChange={(e) => setFee(e.target.value === "" ? "" : Number(e.target.value))}
            placeholder="0 = free"
          />
        </label>
        <label>
          UPI ID
          <input value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="name@bank" />
        </label>
        <label>
          Payment QR {event.payment_qr_url ? "(replace)" : ""}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setQrFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>
      {event.payment_qr_url && (
        <p className="admin-form-hint">
          Current QR is set.{" "}
          <button
            type="button"
            className="linkish"
            disabled={busy}
            onClick={() => {
              void api.admin.events.destroyPaymentQr(event.id)
                .then((d) => onSaved(d.item))
                .catch((err) => setErrors(errorMessages(err, "Could not remove QR")));
            }}
          >
            Remove QR
          </button>
        </p>
      )}
      <button type="button" className="btn btn-sm btn-indigo" disabled={busy} onClick={() => void save()}>
        {busy ? "Saving…" : "Save registration settings"}
      </button>
    </div>
  );
}

export default function AdminEvents() {
  const [tab, setTab] = useState<Tab>("events");
  const [status, setStatus] = useState<ContentStatus | "">("");
  const [events, setEvents] = useState<OwnerEvent[] | null>(null);
  const [counsellors, setCounsellors] = useState<CounsellorAdmin[]>([]);
  const [registrations, setRegistrations] = useState<AdminEventRegistration[] | null>(null);
  const [regStatus, setRegStatus] = useState<EventRegistrationStatus | "">("");
  const [regEventId, setRegEventId] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState<EventFormModal | null>(null);

  useEffect(() => {
    if (!eventForm) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEventForm(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [eventForm]);

  useEffect(() => {
    api.admin.counsellors.list()
      .then((d) => setCounsellors(d.counsellors))
      .catch(() => setCounsellors([]));
  }, []);

  useEffect(() => {
    if (tab !== "events") return;
    let cancelled = false;
    setEvents(null);
    api.admin.events.list(status)
      .then((d) => { if (!cancelled) setEvents(d.items); })
      .catch((err) => { if (!cancelled) setError(errorMessages(err, "Could not load events")[0]); });
    return () => { cancelled = true; };
  }, [tab, status]);

  useEffect(() => {
    if (tab !== "registrations") return;
    let cancelled = false;
    setRegistrations(null);
    api.admin.eventRegistrations.list({
      status: regStatus,
      event_id: regEventId === "" ? undefined : regEventId,
    })
      .then((d) => { if (!cancelled) setRegistrations(d.registrations); })
      .catch((err) => {
        if (!cancelled) setError(errorMessages(err, "Could not load registrations")[0]);
      });
    return () => { cancelled = true; };
  }, [tab, regStatus, regEventId]);

  useEffect(() => {
    if (tab !== "registrations" || events) return;
    let cancelled = false;
    api.admin.events.list("")
      .then((d) => { if (!cancelled) setEvents(d.items); })
      .catch(() => { /* filter can still use registration event titles */ });
    return () => { cancelled = true; };
  }, [tab, events]);

  const eventOptions = useMemo(() => {
    const map = new Map<number, string>();
    (events ?? []).forEach((e) => map.set(e.id, e.title));
    (registrations ?? []).forEach((r) => map.set(r.event.id, r.event.title));
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [events, registrations]);

  function upsertEvent(item: OwnerEvent) {
    setEvents((list) => {
      if (!list) return [item];
      const exists = list.some((e) => e.id === item.id);
      return exists ? list.map((e) => (e.id === item.id ? item : e)) : [item, ...list];
    });
  }

  async function approve(id: number) {
    setBusyId(id);
    setError(null);
    try {
      const d = await api.admin.events.approve(id);
      upsertEvent(d.item);
    } catch (err) {
      setError(errorMessages(err, "Could not approve")[0]);
    } finally {
      setBusyId(null);
    }
  }

  async function reject(id: number) {
    const note = window.prompt("Note for the counsellor (required for rejection)", "Please revise and resubmit.");
    if (note === null) return;
    setBusyId(id);
    setError(null);
    try {
      const d = await api.admin.events.reject(id, note);
      upsertEvent(d.item);
    } catch (err) {
      setError(errorMessages(err, "Could not reject")[0]);
    } finally {
      setBusyId(null);
    }
  }

  async function reviewRegistration(id: number, next: EventRegistrationStatus) {
    const note = next === "rejected"
      ? window.prompt("Optional note for rejection", "")
      : undefined;
    if (next === "rejected" && note === null) return;
    setBusyId(id);
    setError(null);
    try {
      const d = await api.admin.eventRegistrations.update(id, {
        status: next,
        reviewer_note: note || undefined,
      });
      setRegistrations((list) => (list ?? []).map((r) => (r.id === id ? d.registration : r)));
    } catch (err) {
      setError(errorMessages(err, "Could not update registration")[0]);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <header className="admin-page-head">
        <span className="eyebrow eyebrow--light">Admin</span>
        <h1>Events</h1>
        <p>Create events, publish counsellor submissions, open registration, and review student sign-ups.</p>
      </header>

      <div className="event-tabs" role="tablist" aria-label="Admin events sections" style={{ justifyContent: "flex-start", marginBottom: 22 }}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "events"}
          className={`btn btn-sm ${tab === "events" ? "btn-gold" : "btn-line"}`}
          onClick={() => { setTab("events"); setError(null); setNotice(null); }}
        >
          Events
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "registrations"}
          className={`btn btn-sm ${tab === "registrations" ? "btn-gold" : "btn-line"}`}
          onClick={() => { setTab("registrations"); setError(null); setNotice(null); }}
        >
          Registrations
        </button>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      {notice && <div className="form-ok" role="status">{notice}</div>}

      {tab === "events" && (
        <>
          <div className="admin-panel admin-panel--toolbar">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 12 }}>
              <label className="filter-field" style={{ maxWidth: 240, margin: 0 }}>
                <span>Status</span>
                <select value={status} onChange={(e) => setStatus(e.target.value as ContentStatus | "")}>
                  <option value="">All</option>
                  <option value="pending">Awaiting approval</option>
                  <option value="published">Live</option>
                  <option value="rejected">Needs revision</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => setEventForm("create")}
                disabled={counsellors.length === 0}
              >
                Create event
              </button>
            </div>
            {events && (
              <span className="admin-table-count">
                {events.length} {events.length === 1 ? "event" : "events"}
              </span>
            )}
          </div>

          {eventForm && (
            <div
              className="admin-modal"
              role="presentation"
              onClick={(e) => {
                if (e.target === e.currentTarget) setEventForm(null);
              }}
            >
              <div
                className="admin-modal__dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="admin-event-form-title"
              >
                <div className="admin-modal__head">
                  <h2 id="admin-event-form-title">
                    {eventForm === "create" ? "Create an event" : "Edit event"}
                  </h2>
                  <button
                    type="button"
                    className="admin-modal__close"
                    aria-label="Close"
                    onClick={() => setEventForm(null)}
                  >
                    ×
                  </button>
                </div>
                <AdminEventForm
                  target={eventForm}
                  counsellors={counsellors}
                  onCancel={() => setEventForm(null)}
                  onSaved={(item) => {
                    upsertEvent(item);
                    const wasCreate = eventForm === "create";
                    setEventForm(null);
                    setNotice(
                      wasCreate
                        ? `“${item.title}” was created${item.status === "published" ? " and published" : " as a draft"}.`
                        : `“${item.title}” was updated.`,
                    );
                    setStatus("");
                  }}
                />
              </div>
            </div>
          )}

          {events === null && !error && <p className="muted-center">Loading events…</p>}
          {events && events.length === 0 && <div className="admin-soon">No events match this filter.</div>}

          {events && events.length > 0 && (
            <div className="content-list">
              {events.map((item) => (
                <article className="content-card" key={item.id}>
                  <div className="admin-event-card__top">
                    <span className={`status-pill status-pill--${item.status}`}>{statusLabel(item.status)}</span>
                    {item.registration_open && (
                      <span className="status-pill status-pill--published">Registration open</span>
                    )}
                  </div>
                  <h3 style={{ marginTop: 10 }}>{item.title}</h3>
                  <p className="content-meta">
                    {item.author.full_name}
                    {item.starts_at ? ` · ${formatWhen(item.starts_at)}` : ""}
                    {item.fee_rupees ? ` · ₹${item.fee_rupees}` : ""}
                  </p>
                  <p>{item.body.slice(0, 180)}{item.body.length > 180 ? "…" : ""}</p>
                  <div className="content-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-indigo"
                      onClick={() => setEventForm(item)}
                    >
                      Edit
                    </button>
                    {item.status === "pending" && (
                      <>
                        <button className="btn btn-sm btn-gold" disabled={busyId === item.id} onClick={() => void approve(item.id)}>
                          Approve & publish
                        </button>
                        <button className="btn btn-sm btn-line" disabled={busyId === item.id} onClick={() => void reject(item.id)}>
                          Request changes
                        </button>
                      </>
                    )}
                    {item.status === "draft" && (
                      <button className="btn btn-sm btn-gold" disabled={busyId === item.id} onClick={() => void approve(item.id)}>
                        Publish
                      </button>
                    )}
                    {item.status === "published" && (
                      <Link className="btn btn-sm btn-line" to={`/events/${item.slug}`} target="_blank" rel="noreferrer">
                        View live
                      </Link>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-line"
                      onClick={() => {
                        setRegEventId(item.id);
                        setTab("registrations");
                      }}
                    >
                      View registrations
                    </button>
                  </div>
                  {item.status === "published" && (
                    <RegistrationSettings event={item} onSaved={upsertEvent} />
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "registrations" && (
        <>
          <div className="admin-panel admin-panel--toolbar">
            <label className="filter-field" style={{ maxWidth: 220, margin: 0 }}>
              <span>Status</span>
              <select
                value={regStatus}
                onChange={(e) => setRegStatus(e.target.value as EventRegistrationStatus | "")}
              >
                <option value="">All</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </label>
            <label className="filter-field" style={{ maxWidth: 280, margin: 0 }}>
              <span>Event</span>
              <select
                value={regEventId}
                onChange={(e) => setRegEventId(e.target.value ? Number(e.target.value) : "")}
              >
                <option value="">All events</option>
                {eventOptions.map(([id, title]) => (
                  <option key={id} value={id}>{title}</option>
                ))}
              </select>
            </label>
            {registrations && (
              <span className="admin-table-count">
                {registrations.length} {registrations.length === 1 ? "row" : "rows"}
              </span>
            )}
          </div>

          {registrations === null && !error && <p className="muted-center">Loading registrations…</p>}
          {registrations && registrations.length === 0 && (
            <div className="admin-soon">No registrations match this filter.</div>
          )}

          {registrations && registrations.length > 0 && (
            <div className="admin-panel admin-panel--flush">
              <div className="admin-table-scroll">
                <table className="admin-appt-table">
                  <thead>
                    <tr>
                      <th>Submitted</th>
                      <th>Student</th>
                      <th>Event</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((r) => (
                      <tr key={r.id}>
                        <td className="admin-appt-when">{formatWhen(r.created_at)}</td>
                        <td>
                          <b>{r.name}</b>
                          <span className="admin-appt-sub">{r.email}</span>
                          <span className="admin-appt-sub">{r.phone}</span>
                          {(r.class_name || r.school_name) && (
                            <span className="admin-appt-sub">
                              {[r.class_name, r.school_name].filter(Boolean).join(" · ")}
                            </span>
                          )}
                        </td>
                        <td>
                          <b>{r.event.title}</b>
                          {r.event.fee_rupees ? (
                            <span className="admin-appt-sub">₹{r.event.fee_rupees}</span>
                          ) : (
                            <span className="admin-appt-sub">Free</span>
                          )}
                        </td>
                        <td>
                          <span className={`status-pill status-pill--${r.status === "verified" ? "published" : r.status === "rejected" ? "rejected" : "pending"}`}>
                            {r.status}
                          </span>
                        </td>
                        <td>
                          {r.has_screenshot ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-line"
                              onClick={() => {
                                void api.admin.eventRegistrations.openScreenshot(r.id).catch((err) => {
                                  setError(errorMessages(err, "Could not open screenshot")[0]);
                                });
                              }}
                            >
                              View screenshot
                            </button>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="admin-appt-link">
                          <div className="content-actions" style={{ marginTop: 0 }}>
                            {r.status !== "verified" && (
                              <button
                                type="button"
                                className="btn btn-sm btn-gold"
                                disabled={busyId === r.id}
                                onClick={() => void reviewRegistration(r.id, "verified")}
                              >
                                Verify
                              </button>
                            )}
                            {r.status !== "rejected" && (
                              <button
                                type="button"
                                className="btn btn-sm btn-line"
                                disabled={busyId === r.id}
                                onClick={() => void reviewRegistration(r.id, "rejected")}
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
