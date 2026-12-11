import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import SmartImg from "../components/SmartImg.jsx";
import WikiEdit from "../components/WikiEdit.jsx";

// Wiki page for one member: photo, bio, their group, and every Prism card
// that exists for them across the group's Prism versions.
export default function MemberPage() {
  const { name, member } = useParams();
  const [g, setG] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const reload = () => api.publicGroup(name).then(setG).catch(() => {});

  useEffect(() => {
    setG(null); setError(null);
    api.publicGroup(name).then(setG).catch((e) => setError(e.message));
  }, [name]);

  if (error) return <p className="muted"><Link to="/explore">← Wiki</Link><br /><br />{error}</p>;
  if (!g) return <p className="muted">Loading…</p>;

  const m = g.members.find((x) => (x.name || "").toLowerCase() === member.toLowerCase());
  if (!m) return <p className="muted"><Link to={`/explore/${encodeURIComponent(name)}`}>← {name}</Link><br /><br />Member not found.</p>;
  const accent = g.fandom_color || "var(--accent)";
  const versions = g.prism_versions
    .map((v) => ({ ...v, cards: v.cards.filter((c) => c.member === m.name) }))
    .filter((v) => v.cards.length > 0);
  const mates = g.members.filter((x) => x.name !== m.name);

  return (
    <div className="pg">
      <p className="muted"><Link to="/explore">Wiki</Link> / <Link to={`/explore/${encodeURIComponent(g.name)}`}>{g.name}</Link></p>
      <div className="member-hero" style={{ "--fc": accent }}>
        <div className="member-hero-photo">
          <SmartImg src={m.image_url} fallback={<div className="member-photo-fallback"><span>{(m.name || "?").charAt(0)}</span></div>} />
        </div>
        <div>
          <h2 style={{ margin: 0 }}>{m.name} <button className="secondary edit-btn" onClick={() => setEditing(true)}>✏️ Edit</button></h2>
          <div className="muted" style={{ marginTop: 2 }}>
            member of <Link to={`/explore/${encodeURIComponent(g.name)}`}>{g.name}</Link>
            {g.korean_name ? ` (${g.korean_name})` : ""}{g.company ? ` · ${g.company}` : ""}
          </div>
          {g.fandom_name && <span className="pg-fandom" style={{ background: accent, display: "inline-block", marginTop: 8 }}>{g.fandom_name}</span>}
          {m.bio && <p style={{ marginTop: 12 }}>{m.bio}</p>}
        </div>
      </div>

      {versions.length > 0 && (
        <section className="pg-section">
          <h3>Prism cards</h3>
          {versions.map((v) => (
            <div key={v.id} className="pv">
              <div className="pv-head">
                <span className="prism-dot" style={{ background: v.color }} />
                <strong>{v.name}</strong>
                <span className="muted" style={{ fontSize: 13 }}>{v.cards.length} cards</span>
              </div>
              <div className="pv-cards">
                {v.cards.map((c, i) => (
                  <div key={i} className="pv-card" style={{ borderColor: v.color }}>
                    <SmartImg src={c.art_url} fallback={<div className="pv-card-fallback" />} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {mates.length > 0 && (
        <section className="pg-section">
          <h3>Other members of {g.name}</h3>
          <div className="member-grid">
            {mates.map((x, i) => (
              <Link key={i} to={`/explore/${encodeURIComponent(g.name)}/members/${encodeURIComponent(x.name)}`} className="member-tile" style={{ color: "inherit" }}>
                <div className="member-photo">
                  <SmartImg src={x.image_url} fallback={<div className="member-photo-fallback"><span>{(x.name || "?").charAt(0)}</span></div>} />
                </div>
                <div className="member-name">{x.name}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {editing && <WikiEdit group={g.name} data={g} member={m} onSaved={reload} onClose={() => setEditing(false)} />}
    </div>
  );
}
