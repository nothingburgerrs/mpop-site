import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import SmartImg from "../components/SmartImg.jsx";

// The wiki: a public, kpopping-style directory. Browse and search every group,
// member and album in the world, not just the ones you own. Read-only.
export default function Explore() {
  const [groups, setGroups] = useState(null);
  const [index, setIndex] = useState(null);        // { members, albums } for the other tabs
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("groups");
  const [q, setQ] = useState("");

  useEffect(() => {
    api.publicGroups().then((d) => setGroups(d.groups)).catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (tab !== "groups" && !index) {
      api.publicIndex().then(setIndex).catch((e) => setError(e.message));
    }
  }, [tab, index]);

  const s = q.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!groups) return [];
    if (!s) return groups;
    return groups.filter((g) =>
      (g.name || "").toLowerCase().includes(s) ||
      (g.korean_name || "").toLowerCase().includes(s) ||
      (g.company || "").toLowerCase().includes(s));
  }, [groups, s]);
  const members = useMemo(() => (index ? index.members.filter((m) =>
    !s || `${m.name} ${m.group}`.toLowerCase().includes(s)) : []), [index, s]);
  const albums = useMemo(() => (index ? index.albums.filter((a) =>
    !s || `${a.name} ${a.group} ${a.title_track}`.toLowerCase().includes(s)) : []), [index, s]);

  if (error) return <p className="muted">{error}</p>;
  if (!groups) return <p className="muted">Loading…</p>;

  const placeholder = { groups: `Search ${groups.length} groups…`,
    members: `Search ${index ? index.members.length : ""} members…`,
    albums: `Search ${index ? index.albums.length : ""} albums…` }[tab];

  return (
    <>
      <h2>Wiki</h2>
      <p className="subtitle">Every group, member and album in the world — search by name, company, or Korean name.</p>

      <div className="tabs">
        <button className={tab === "groups" ? "tab active" : "tab"} onClick={() => setTab("groups")}>Groups</button>
        <button className={tab === "members" ? "tab active" : "tab"} onClick={() => setTab("members")}>Members</button>
        <button className={tab === "albums" ? "tab active" : "tab"} onClick={() => setTab("albums")}>Albums</button>
      </div>

      <input
        className="explore-search" type="search" value={q}
        onChange={(e) => setQ(e.target.value)} placeholder={placeholder} />

      {tab === "groups" && (filtered.length === 0 ? (
        <p className="muted">No groups match “{q}”.</p>
      ) : (
        <div className="explore-grid">
          {filtered.map((g) => (
            <Link key={g.name} to={`/explore/${encodeURIComponent(g.name)}`} className="group-card">
              <div className="group-card-art">
                <SmartImg src={g.profile_picture} fallback={
                  <div className="group-card-fallback" style={{ background: g.fandom_color || "var(--accent-dim)" }}>
                    <span>{(g.name || "?").charAt(0)}</span>
                  </div>} />
                <span className={"tier-badge tier-" + (g.tier || "NUGU").toLowerCase()}>{g.tier}</span>
              </div>
              <div className="group-card-body">
                <div className="group-card-name">
                  {g.name}
                  {g.is_disbanded && <span className="badge" style={{ marginLeft: 6 }}>disbanded</span>}
                </div>
                <div className="group-card-meta">{g.korean_name || g.company}</div>
                <div className="group-card-sub">{g.member_count} members · {g.album_count} albums</div>
              </div>
            </Link>
          ))}
        </div>
      ))}

      {tab === "members" && (!index ? <p className="muted">Loading…</p> : members.length === 0 ? (
        <p className="muted">No members match “{q}”.</p>
      ) : (
        <div className="explore-grid">
          {members.map((m, i) => (
            <Link key={m.group + m.name + i} to={`/explore/${encodeURIComponent(m.group)}/members/${encodeURIComponent(m.name)}`} className="group-card">
              <div className="group-card-art member-art">
                <SmartImg src={m.image_url} fallback={<div className="member-photo-fallback"><span>{(m.name || "?").charAt(0)}</span></div>} />
              </div>
              <div className="group-card-body">
                <div className="group-card-name">{m.name}</div>
                <div className="group-card-meta">{m.group}{m.is_disbanded ? " · disbanded" : ""}</div>
              </div>
            </Link>
          ))}
        </div>
      ))}

      {tab === "albums" && (!index ? <p className="muted">Loading…</p> : albums.length === 0 ? (
        <p className="muted">No albums match “{q}”.</p>
      ) : (
        <div className="explore-grid">
          {albums.map((a, i) => (
            <Link key={a.group + a.name + i} to={`/explore/${encodeURIComponent(a.group)}`} className="group-card">
              <div className="group-card-art">
                <SmartImg src={a.image_url} fallback={<div className="album-cover-fallback" />} />
              </div>
              <div className="group-card-body">
                <div className="group-card-name">{a.name}</div>
                <div className="group-card-meta">{a.group}</div>
                <div className="group-card-sub">{(a.streams || 0).toLocaleString()} streams{a.title_track ? ` · ${a.title_track}` : ""}</div>
              </div>
            </Link>
          ))}
        </div>
      ))}
    </>
  );
}
