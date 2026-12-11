import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import SmartImg from "../components/SmartImg.jsx";
import WikiEdit from "../components/WikiEdit.jsx";
import WikiHistory from "../components/WikiHistory.jsx";

const fmt = (n) => (n || 0).toLocaleString();

// Public, read-only group page — a fan-site view anyone signed in can open:
// hero, members, prism versions, discography, videos.
export default function PublicGroup() {
  const { name } = useParams();
  const [g, setG] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);   // "group" | member object
  const [tick, setTick] = useState(0);
  const reload = () => { api.publicGroup(name).then(setG).catch(() => {}); setTick((t) => t + 1); };

  useEffect(() => {
    setG(null); setError(null);
    api.publicGroup(name).then(setG).catch((e) => setError(e.message));
  }, [name]);

  if (error) return <p className="muted"><Link to="/explore">← Wiki</Link><br /><br />{error}</p>;
  if (!g) return <p className="muted">Loading…</p>;

  const accent = g.fandom_color || "var(--accent)";

  return (
    <div className="pg">
      <p className="muted"><Link to="/explore">← Wiki</Link></p>

      <div className="hero" style={{ "--fc": accent }}>
        <SmartImg className="hero-bg" src={g.banner_url}
          fallback={<div className="hero-bg hero-bg-fallback" />} />
        <div className="hero-scrim" />
        <div className="hero-content">
          <SmartImg className="hero-avatar" src={g.profile_picture} />
          <div className="hero-text">
            <div className="hero-badges">
              <span className={"tier-badge tier-" + (g.tier || "NUGU").toLowerCase()}>{g.tier}</span>
              {g.is_disbanded && <span className="badge">disbanded</span>}
            </div>
            <h1 className="hero-name">{g.name}</h1>
            <button className="secondary edit-btn" onClick={() => setEditing("group")}>✏️ Edit info</button>
            {g.korean_name && <div className="hero-korean">{g.korean_name}</div>}
            <div className="hero-stats">
              <span><strong>{g.members.length}</strong> members</span>
              <span><strong>{g.albums.length}</strong> albums</span>
              <span><strong>{fmt(g.wins)}</strong> wins</span>
              <span><strong>{fmt(g.popularity)}</strong> popularity</span>
            </div>
          </div>
        </div>
      </div>

      {(g.description || g.fandom_name) && (
        <p className="pg-desc">
          {g.fandom_name && <><span className="pg-fandom" style={{ background: accent }}>{g.fandom_name}</span> </>}
          {g.description}
        </p>
      )}

      {g.members.length > 0 && (
        <section className="pg-section">
          <h3>Members</h3>
          <div className="member-grid">
            {g.members.map((m, i) => (
              <div key={i} className="member-tile-wrap">
              <button className="edit-btn" title="Edit photo / bio" onClick={() => setEditing(m)}>✏️</button>
              <Link to={`/explore/${encodeURIComponent(g.name)}/members/${encodeURIComponent(m.name)}`} className="member-tile" style={{ color: "inherit" }}>
                <div className="member-photo">
                  <SmartImg src={m.image_url}
                    fallback={<div className="member-photo-fallback"><span>{(m.name || "?").charAt(0)}</span></div>} />
                </div>
                <div className="member-name">{m.name}</div>
                {m.bio && <div className="member-bio">{m.bio}</div>}
              </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {g.prism_versions.length > 0 && (
        <section className="pg-section">
          <h3>Prisms</h3>
          {g.prism_versions.map((v) => (
            <div key={v.id} className="pv">
              <div className="pv-head">
                <span className="prism-dot" style={{ background: v.color }} />
                <strong>{v.name}</strong>
                <span className="muted" style={{ fontSize: 13 }}>{v.cards.length} cards</span>
              </div>
              {v.cards.length > 0 && (
                <div className="pv-cards">
                  {v.cards.map((c, i) => (
                    <div key={i} className="pv-card" style={{ borderColor: v.color }} title={c.member}>
                      <SmartImg src={c.art_url} fallback={<div className="pv-card-fallback" />} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {g.albums.length > 0 && (
        <section className="pg-section">
          <h3>Discography</h3>
          <div className="album-grid">
            {g.albums.map((a) => (
              <Link key={a.name} to={`/explore/${encodeURIComponent(g.name)}/albums/${encodeURIComponent(a.name)}`} className="album-tile" style={{ color: "inherit" }}>
                <div className="album-cover">
                  <SmartImg src={a.image_url} fallback={<div className="album-cover-fallback" />} />
                </div>
                <div className="album-name">{a.name}</div>
                <div className="album-meta">{fmt(a.streams)} streams</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {g.videos.length > 0 && (
        <section className="pg-section">
          <h3>Videos</h3>
          <div className="video-grid">
            {g.videos.map((v) => (
              <div key={v.id} className="video-tile">
                <div className="video-thumb"><SmartImg src={v.thumbnail_url} fallback={<div className="album-cover-fallback" />} /></div>
                <div className="video-title">{v.title}</div>
                <div className="album-meta">{fmt(v.views)} views</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="pg-section">
        <h3>Page history</h3>
        <WikiHistory group={g.name} refreshKey={tick} onReverted={reload} />
      </section>

      {editing && (
        <WikiEdit group={g.name} data={g} member={editing === "group" ? null : editing}
          onSaved={reload} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
