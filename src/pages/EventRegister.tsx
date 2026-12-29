import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

/** Deep links to /events/:slug/register open the form on the event page instead. */
export default function EventRegister() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (slug) {
      navigate(`/events/${encodeURIComponent(slug)}`, { replace: true, state: { openRegister: true } });
    } else {
      navigate("/events", { replace: true });
    }
  }, [slug, navigate]);

  return <p className="center-note">Loading…</p>;
}