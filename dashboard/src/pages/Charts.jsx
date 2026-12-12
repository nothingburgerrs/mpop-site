import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import SmartImg from "../components/SmartImg.jsx";

const fmt = (n) => (n || 0).toLocaleString();

function Trend({ e, platform }) {
  if (platform && e.lw == null) return <span className="trend" />;
  if (e.lw == null) return <span className="trend new" title={e.re_entry ? "Re-entry" : "New"}>{e.re_entry ? "RE" : "NEW"}</span>;
  if (e.rank < e.lw) return <span className="trend up" title={`Up from #${e.lw}`}>▲</span>;
  if (e.rank > e.lw) return <span className="trend down" title={`Down from #${e.lw}`}>▼</span>;
  return <span className="trend same" title="No change">▶</span>;
}

// Weekly charts, Billboard-style: ranked by that week's streams, with last week,
// peak and weeks-on-chart worked out from the stored weekly history.
export default function Charts() {
  const [kind, setKind] = useState("MelOn");
  const [ctype, setCtype] = useState("songs");     // "songs" | "albums"
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(null);
    api.publicCharts(kind, ctype).then(setData).catch((e) => setError(e.message));
  }, [kind, ctype]);

  if (error) return <p className="muted">{error}</p>;

  return (
    <>
      <h2>Charts</h2>
      <p className="subtitle">Songs match <code>/songchart</code> and albums match <code>/charts</code> in Discord. Tap a row to open the album.</p>

      <div className="tabs">
        {["MelOn", "Genie", "Bugs", "FLO"].map((p) => (
          <button key={p} className={kind === p ? "tab active" : "tab"} onClick={() => setKind(p)}>{p}</button>
        ))}
      </div>
      <div className="tabs sub">
        <button className={ctype === "songs" ? "tab active" : "tab"} onClick={() => setCtype("songs")}>Songs</button>
        <button className={ctype === "albums" ? "tab active" : "tab"} onClick={() => setCtype("albums")}>Albums</button>
      </div>

      {!data ? <p className="muted">Loading…</p> : data.entries.length === 0 ? <p className="muted">Nothing charted yet.</p> : (
        <>
          <div className="chart-head">
            <div className="chart-week">{data.platform ? `${kind.toUpperCase()} · ${ctype === "songs" ? "SONGS" : "ALBUMS"} · ${data.label.toUpperCase()}` : `WEEK OF ${data.label.toUpperCase()}`}{data.in_progress ? " · IN PROGRESS" : ""}</div>
          </div>

          <div className="chart-list">
            {data.entries.map((e) => e.unavailable ? (
              <div key={"u" + e.rank} className="chart-row is-unavailable">
                <div className="chart-rank">{e.rank}</div>
                <div className="chart-cover"><div className="album-cover-fallback" /></div>
                <span className="trend" />
                <div className="chart-title">
                  <div className="chart-song">Unavailable</div>
                  <div className="chart-artist">Not an M-pop release</div>
                </div>
              </div>
            ) : (
              <Link key={e.rank + e.title + e.album} className={"chart-row" + (e.rank === 1 ? " is-one" : "")}
                to={`/explore/${encodeURIComponent(e.group || "")}/albums/${encodeURIComponent(e.album)}`}>
                <div className="chart-rank">{e.rank}</div>
                <div className="chart-cover"><SmartImg src={e.image_url} fallback={<div className="album-cover-fallback" />} /></div>
                <Trend e={e} platform={data.platform} />
                <div className="chart-title">
                  <div className="chart-song">{e.title}</div>
                  <div className="chart-artist">{e.group}{ctype === "songs" && e.title !== e.album ? ` · ${e.album}` : ""}</div>
                </div>
                <div className="chart-stats">
                  <div><span>{ctype === "songs" ? "SONG STREAMS" : "TOTAL STREAMS"}</span><b>{fmt(e.streams)}</b></div>
                  {ctype !== "songs" && <div><span>LW</span><b>{e.lw ?? "—"}</b></div>}
                  {ctype !== "songs" && <div><span>PEAK</span><b>{e.peak}</b></div>}
                  {e.weeks_at_1 > 0 && <div><span>WEEKS AT NO.1</span><b>{e.weeks_at_1}</b></div>}
                  {e.weeks != null && <div><span>WEEKS ON CHART</span><b>{e.weeks}</b></div>}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
