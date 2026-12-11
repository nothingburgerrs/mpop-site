import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

const fmt = (n) => (typeof n === "number" ? n.toLocaleString() : n ?? "-");

function ago(seconds) {
  if (seconds == null) return "never";
  if (seconds < 90) return `${seconds}s ago`;
  if (seconds < 5400) return `${Math.round(seconds / 60)} min ago`;
  return `${Math.round(seconds / 3600)} h ago`;
}

// Bot-admin-only status page: organic growth, off-site backup, data health.
// Read-only - it never changes anything; actions stay as mpop! commands in Discord.
export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    api.adminStatus().then(setData).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  if (error === "admins only") {
    return (
      <>
        <h2>Admin</h2>
        <p className="muted">This page is only for the bot's administrators.</p>
      </>
    );
  }
  if (error) return <p className="muted">Could not load status: {error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  const { counts, organic, backup, health, tasks } = data;
  const backupOk = backup.enabled && backup.last_upload_seconds_ago != null && !backup.last_error;

  return (
    <>
      <h2>Admin</h2>
      <p className="subtitle">
        Read-only status. Actions are Discord commands: <code>mpop!organic</code>,{" "}
        <code>mpop!cloudbackup</code>, <code>mpop!restorecloud</code>, <code>mpop!health</code>.{" "}
        <button className="secondary" onClick={load} style={{ marginLeft: 8 }}>Refresh</button>
      </p>

      <div className="card-grid" style={{ marginBottom: 28 }}>
        <div className="card"><div className="title">{fmt(counts.groups)}</div><div className="meta">Groups</div></div>
        <div className="card"><div className="title">{fmt(counts.albums)}</div><div className="meta">Albums</div></div>
        <div className="card"><div className="title">{fmt(counts.videos)}</div><div className="meta">Videos</div></div>
        <div className="card"><div className="title">{fmt(counts.players)}</div><div className="meta">Players</div></div>
      </div>

      <h3>Off-site backup</h3>
      <p>
        <span className="badge">{!backup.enabled ? "Not configured" : backupOk ? "Healthy" : "Check this"}</span>{" "}
        {backup.enabled ? (
          <span className="muted">
            Last upload: {ago(backup.last_upload_seconds_ago)} · uploads at most every {backup.push_interval_seconds}s,
            hourly snapshots kept.
            {backup.last_error ? <> Last error: <code>{backup.last_error}</code></> : null}
          </span>
        ) : (
          <span className="muted">Set BACKUP_URL and BACKUP_SECRET in the server's .env.</span>
        )}
      </p>

      <h3 style={{ marginTop: 28 }}>Organic growth</h3>
      <p className="muted">
        {organic.enabled ? "On" : "Off"} · last applied: {ago(organic.last_run_seconds_ago)} · base{" "}
        {fmt(organic.settings.base_streams_per_day)} streams/day for a brand-new album of an average group ·
        royalties {organic.settings.pays_royalties ? "paid" : "not paid"}.
      </p>
      <p>
        Today's preview: <b>{fmt(organic.preview.albums)}</b> albums, +<b>{fmt(organic.preview.streams)}</b> streams,
        +<b>{fmt(organic.preview.views)}</b> MV views.
      </p>
      <table>
        <thead><tr><th>Album</th><th>Group</th><th>Streams / day</th><th>MV views / day</th></tr></thead>
        <tbody>
          {organic.preview.top.map((r) => (
            <tr key={r.album}>
              <td>{r.album}</td><td>{r.group}</td><td>+{fmt(r.streams)}</td><td>+{fmt(r.views)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{ marginTop: 28 }}>Data health</h3>
      {health.total === 0 ? (
        <p className="muted">All clear: no data problems found.</p>
      ) : (
        <table>
          <thead><tr><th>Finding</th><th>Count</th><th>Examples</th></tr></thead>
          <tbody>
            {health.issues.map((i) => (
              <tr key={i.title}>
                <td>{i.title}</td><td>{i.count}</td><td className="muted">{i.examples.join("; ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3 style={{ marginTop: 28 }}>Daily jobs: last run</h3>
      <table>
        <thead><tr><th>Job</th><th>Last ran</th></tr></thead>
        <tbody>
          {Object.entries(tasks).map(([name, secs]) => (
            <tr key={name}><td>{name}</td><td className="muted">{ago(secs)}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
