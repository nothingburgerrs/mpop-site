import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import PrismCard from "../components/PrismCard.jsx";
import SmartImg from "../components/SmartImg.jsx";

const fmt = (n) => (n || 0).toLocaleString();

// "My Prisms": everything the signed-in player owns, plus grid progress.
export default function Collection() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("cards");
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [sort, setSort] = useState("new");

  useEffect(() => {
    api.collection().then(setData).catch((e) => setError(e.message));
  }, []);

  const groups = useMemo(() => (data ? [...new Set(data.cards.map((c) => c.group))].sort() : []), [data]);

  const cards = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    let list = data.cards.filter((c) =>
      (!group || c.group === group) &&
      (!s || `${c.member} ${c.group} ${c.version} ${c.serial}`.toLowerCase().includes(s)));
    if (sort === "new") list = [...list].reverse();
    else if (sort === "member") list = [...list].sort((a, b) => a.member.localeCompare(b.member));
    else if (sort === "group") list = [...list].sort((a, b) => a.group.localeCompare(b.group) || a.member.localeCompare(b.member));
    return list;
  }, [data, q, group, sort]);

  const grids = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    return data.grids
      .filter((g) => (!group || g.group === group) && (!s || `${g.member} ${g.group} ${g.version}`.toLowerCase().includes(s)))
      .sort((a, b) => Number(b.complete) - Number(a.complete) || (b.have / (b.total || 1)) - (a.have / (a.total || 1)));
  }, [data, q, group]);

  if (error) return <p className="muted">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  const completeCount = data.grids.filter((g) => g.complete).length;

  return (
    <>
      <h2>My Prisms</h2>
      <p className="subtitle">Your collection. Get more in the <Link to="/store">Store</Link> or with <code>/pull</code> in Discord.</p>

      <div className="stat-row">
        <div className="stat"><div className="stat-n">{fmt(data.cards.length)}</div><div className="stat-l">cards</div></div>
        <div className="stat"><div className="stat-n">{fmt(data.grids.length)}</div><div className="stat-l">grids started</div></div>
        <div className="stat"><div className="stat-n">{fmt(completeCount)}</div><div className="stat-l">grids complete</div></div>
        <div className="stat"><div className="stat-n">{data.free_pulls_left}/{data.free_pulls_per_day}</div><div className="stat-l">free pulls today</div></div>
        <div className="stat"><div className="stat-n">{fmt(data.balance)}</div><div className="stat-l">pesos</div></div>
      </div>

      {data.cards.length === 0 ? (
        <p className="muted">You don't own any Prisms yet. <Link to="/store">Open your free daily pulls →</Link></p>
      ) : (
        <>
          <div className="tabs">
            <button className={tab === "cards" ? "tab active" : "tab"} onClick={() => setTab("cards")}>Cards ({cards.length})</button>
            <button className={tab === "grids" ? "tab active" : "tab"} onClick={() => setTab("grids")}>Grids ({grids.length})</button>
          </div>
          <div className="filters">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search member, group, version or serial…" />
            <select value={group} onChange={(e) => setGroup(e.target.value)}>
              <option value="">All groups</option>
              {groups.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            {tab === "cards" && (
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">Newest first</option>
                <option value="member">Member A–Z</option>
                <option value="group">Group A–Z</option>
              </select>
            )}
          </div>

          {tab === "cards" ? (
            cards.length === 0 ? <p className="muted">No cards match.</p> : (
              <div className="pcard-grid">
                {cards.map((c, i) => <PrismCard key={c.serial + i} card={c} />)}
              </div>
            )
          ) : (
            grids.length === 0 ? <p className="muted">No grids match.</p> : (
              <div className="grid-list">
                {grids.map((g) => (
                  <div key={`${g.group}|${g.member}|${g.version_id}`} className="grid-row" style={{ "--pc": g.color }}>
                    <div className="grid-art">
                      {g.complete && g.special_url
                        ? <SmartImg src={g.special_url} fallback={<span>💠</span>} />
                        : <span>{g.complete ? "💠" : "▦"}</span>}
                    </div>
                    <div className="grid-main">
                      <div className="grid-title">
                        <Link to={`/explore/${encodeURIComponent(g.group)}/members/${encodeURIComponent(g.member)}`}>{g.member}</Link>
                        <span className="muted"> · {g.group} · {g.version}</span>
                        {g.complete && <span className="badge" style={{ marginLeft: 8 }}>complete</span>}
                        {g.locked && <span title="Locked with /lockgrid" style={{ marginLeft: 6 }}>🔒</span>}
                      </div>
                      <div className="grid-bar"><div style={{ width: `${Math.round(100 * g.have / (g.total || 1))}%` }} /></div>
                    </div>
                    <div className="grid-count">{g.have}/{g.total}</div>
                  </div>
                ))}
              </div>
            )
          )}
        </>
      )}
    </>
  );
}
