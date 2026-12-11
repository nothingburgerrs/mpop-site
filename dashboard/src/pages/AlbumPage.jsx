import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import SmartImg from "../components/SmartImg.jsx";

const fmt = (n) => (n || 0).toLocaleString();
const compact = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(0) + "K" : String(n));

// Wiki page for one album: totals, chart peaks, weekly streams, and the tracklist.
export default function AlbumPage() {
  const { name, album } = useParams();
  const [a, setA] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setA(null); setError(null);
    api.publicAlbum(album).then(setA).catch((e) => setError(e.message));
  }, [album]);

  if (error) return <p className="muted"><Link to={`/explore/${encodeURIComponent(name)}`}>← {name}</Link><br /><br />{error}</p>;
  if (!a) return <p className="muted">Loading…</p>;

  const max = Math.max(1, ...a.weekly_streams.map((w) => w.streams));
  const hasPlat = Object.values(a.platforms).some((p) => p.rank != null || p.peak != null);

  return (
    <div className="pg">
      <p className="muted"><Link to="/explore">Wiki</Link> / <Link to={`/explore/${encodeURIComponent(a.group || name)}`}>{a.group || name}</Link></p>
      <div className="album-hero">
        <div className="album-hero-cover"><SmartImg src={a.image_url} fallback={<div className="album-cover-fallback" />} /></div>
        <div>
          <h2 style={{ margin: 0 }}>{a.name}</h2>
          <div className="muted">by <Link to={`/explore/${encodeURIComponent(a.group || "")}`}>{a.group}</Link>
            {a.group_korean ? ` (${a.group_korean})` : ""}</div>
          <div className="hero-badges" style={{ marginTop: 8 }}>
            {a.type && <span className="badge">{a.type}</span>}
            {a.format && <span className="badge">{a.format}</span>}
            {a.is_active && <span className="badge">active promotion</span>}
          </div>
          <div className="muted" style={{ marginTop: 6, fontSize: 13 }}>
            {a.release_date ? `Released ${a.release_date}` : ""}{a.title_track ? ` · Title track: ${a.title_track}` : ""}
          </div>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat"><div className="stat-n">{compact(a.streams)}</div><div className="stat-l">streams</div></div>
        <div className="stat"><div className="stat-n">{compact(a.mv_views)}</div><div className="stat-l">MV views</div></div>
        <div className="stat"><div className="stat-n">{fmt(a.sales)}</div><div className="stat-l">sales</div></div>
        <div className="stat"><div className="stat-n">{a.wins}</div><div className="stat-l">wins</div></div>
        <div className="stat"><div className="stat-n">{a.chart.peak ? `#${a.chart.peak}` : "—"}</div><div className="stat-l">weekly chart peak</div></div>
        <div className="stat"><div className="stat-n">{a.chart.weeks}</div><div className="stat-l">weeks on chart</div></div>
      </div>

      {hasPlat && (
        <section className="pg-section">
          <h3>Platform charts</h3>
          <div className="plat-row">
            {Object.entries(a.platforms).map(([p, v]) => (
              <div key={p} className="plat">
                <div className="plat-name">{p}</div>
                <div className="plat-rank">{v.rank != null ? `#${v.rank}` : "—"}</div>
                <div className="muted" style={{ fontSize: 12 }}>{v.peak != null ? `peak #${v.peak}` : "not charted"}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {a.weekly_streams.length > 0 && (
        <section className="pg-section">
          <h3>Streams per week</h3>
          <div className="bars">
            {a.weekly_streams.map((w) => (
              <div key={w.week} className="bar" title={`${w.week}: ${fmt(w.streams)}`}>
                <div className="bar-val">{compact(w.streams)}</div>
                <div className="bar-fill" style={{ height: `${Math.max(3, Math.round(100 * w.streams / max))}%` }} />
                <div className="bar-lab">{w.week.slice(-2)}</div>
              </div>
            ))}
          </div>
          <div className="muted" style={{ fontSize: 12 }}>Week number of the year on the bottom.</div>
        </section>
      )}

      {a.songs.length > 0 && (
        <section className="pg-section">
          <h3>Tracklist</h3>
          <div className="tracks">
            <div className="track track-head"><span>#</span><span>Song</span><span>Streams</span><span>MV views</span><span>Peak</span><span>Weeks</span></div>
            {a.songs.map((s, i) => (
              <div key={s.name} className="track">
                <span>{i + 1}</span>
                <span>{s.is_title ? "⭐ " : ""}{s.name}</span>
                <span>{fmt(s.streams)}</span>
                <span>{s.mv_views ? fmt(s.mv_views) : "—"}</span>
                <span>{s.peak ? `#${s.peak}` : "—"}</span>
                <span>{s.weeks || "—"}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {a.videos.length > 0 && (
        <section className="pg-section">
          <h3>Videos</h3>
          <div className="video-grid">
            {a.videos.map((v) => (
              <div key={v.id} className="video-tile">
                <div className="video-thumb"><SmartImg src={v.thumbnail_url} fallback={<div className="album-cover-fallback" />} /></div>
                <div className="video-title">{v.title}</div>
                <div className="album-meta">{fmt(v.views)} views</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
