import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import SmartImg from "../components/SmartImg.jsx";

const fmt = (n) => (n || 0).toLocaleString();

function Trend({ e }) {
  if (e.lw == null) return <span className="trend new" title={e.re_entry ? "Re-entry" : "New"}>{e.re_entry ? "RE" : "NEW"}</span>;
  if (e.rank < e.lw) return <span className="trend up" title={`Up from #${e.lw}`}>▲</span>;
  if (e.rank > e.lw) return <span className="trend down" title={`Down from #${e.lw}`}>▼</span>;
  return <span className="trend same" title="No change">▶</span>;
}

// Weekly charts, Billboard-style: ranked by that week's streams, with last week,
// peak and weeks-on-chart worked out from the stored weekly history.
export default function Charts() {
  const [kind, setKind] = useState("songs");
  const [week, setWeek] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(null);
    api.publicCharts(kind, week).then(setData).catch((e) => setError(e.message));
  }, [kind, week]);

  if (error) return <p className="muted">{error}</p>;
  const weeks = data ? data.weeks : [];
  const i = data ? weeks.indexOf(data.week) : -1;
  const go = (d) => { const w = weeks[i + d]; if (w) setWeek(w); };

  return (
    <>
      <h2>Charts</h2>
      <p className="subtitle">Weekly rankings by streams. Tap a row to open the album.</p>

      <div className="tabs">
        <button className={kind === "songs" ? "tab active" : "tab"} onClick={() => { setKind("songs"); setWeek(null); }}>Songs</button>
        <button className={kind === "albums" ? "tab active" : "tab"} onClick={() => { setKind("albums"); setWeek(null); }}>Albums</button>
      </div>

      {!data ? <p className="muted">Loading…</p> : data.entries.length === 0 ? <p className="muted">Nothing charted yet.</p> : (
        <>
          <div className="chart-head">
            <div className="chart-week">WEEK OF {data.label.toUpperCase()}{data.in_progress ? " · IN PROGRESS" : ""}</div>
            <div className="chart-nav">
              <button className="secondary" disabled={i <= 0} onClick={() => go(-1)}>◀</button>
              <select value={data.week} onChange={(e) => setWeek(e.target.value)}>
                {[...weeks].reverse().map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
              <button className="secondary" disabled={i >= weeks.length - 1} onClick={() => go(1)}>▶</button>
            </div>
          </div>

          <div className="chart-list">
            {data.entries.map((e) => (
              <Link key={e.rank + e.title + e.album} className={"chart-row" + (e.rank === 1 ? " is-one" : "")}
                to={`/explore/${encodeURIComponent(e.group || "")}/albums/${encodeURIComponent(e.album)}`}>
                <div className="chart-rank">{e.rank}</div>
                <div className="chart-cover"><SmartImg src={e.image_url} fallback={<div className="album-cover-fallback" />} /></div>
                <Trend e={e} />
                <div className="chart-title">
                  <div className="chart-song">{e.title}</div>
                  <div className="chart-artist">{e.group}{kind === "songs" && e.title !== e.album ? ` · ${e.album}` : ""}</div>
                </div>
                <div className="chart-stats">
                  <div><span>STREAMS</span><b>{fmt(e.streams)}</b></div>
                  <div><span>LW</span><b>{e.lw ?? "—"}</b></div>
                  <div><span>PEAK</span><b>{e.peak}</b></div>
                  {e.weeks_at_1 > 0 && <div><span>WEEKS AT NO.1</span><b>{e.weeks_at_1}</b></div>}
                  <div><span>WEEKS ON CHART</span><b>{e.weeks}</b></div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
