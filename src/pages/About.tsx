import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type CounsellorSummary } from "../api";
import CounsellorCard from "../components/CounsellorCard";
import { ABOUT, type TextSection } from "../data/pageContent";
import "./About.css";

// Founders who are also counsellors are shown from their live profiles.
const FOUNDER_SLUGS = ["puja-jain", "chinmai-hemanth"];

function Block({ section, h1 = false }: { section: TextSection; h1?: boolean }) {
  const Heading = h1 ? "h1" : "h2";
  return (
    <div className="about-block">
      <Heading>{section.heading}</Heading>
      {section.paragraphs.map((text) => (
        <p key={text}>{text}</p>
      ))}
    </div>
  );
}

export default function About() {
  const [people, setPeople] = useState<CounsellorSummary[] | null>(null);

  useEffect(() => {
    let active = true;
    api.counsellors
      .list()
      .then((d) => {
        if (active) setPeople(d.counsellors);
      })
      .catch(() => {
        if (active) setPeople([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const founders = FOUNDER_SLUGS.map((slug) => people?.find((c) => c.slug === slug)).filter(
    (c): c is CounsellorSummary => Boolean(c),
  );
  const team = (people ?? []).filter((c) => !FOUNDER_SLUGS.includes(c.slug));
  const hasVision = ABOUT.vision !== null;

  return (
    <>
      <section className="section">
        <div className="container">
          <Block section={ABOUT.who} h1 />
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <Block section={ABOUT.mission} />
        </div>
      </section>

      {ABOUT.vision && (
        <section className="section">
          <div className="container">
            <Block section={ABOUT.vision} />
          </div>
        </section>
      )}

      <section className={hasVision ? "section section--tint" : "section"} id="founders">
        <div className="container">
          <div className="section-head">
            <h2>{ABOUT.foundersHeading}</h2>
          </div>
          <article className="card about-founder">
            <h3>{ABOUT.founder.name}</h3>
            <p className="about-founder__qual">{ABOUT.founder.qualification}</p>
            {ABOUT.founder.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </article>
          {founders.length > 0 && (
            <div className="counsellor-grid">
              {founders.map((c) => (
                <CounsellorCard key={c.id} c={c} />
              ))}
            </div>
          )}
        </div>
      </section>

      {team.length > 0 && (
        <section className={hasVision ? "section" : "section section--tint"} id="team">
          <div className="container">
            <div className="section-head">
              <h2>{ABOUT.teamHeading}</h2>
            </div>
            <div className="counsellor-grid">
              {team.map((c) => (
                <CounsellorCard key={c.id} c={c} />
              ))}
            </div>
            <div className="center-cta">
              <Link className="btn btn-indigo" to="/counsellors">See all counsellors</Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
