import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

const FIELD = { profile_picture: "profile picture", banner_url: "banner", description: "description",
  korean_name: "Korean name", image_url: "photo", bio: "bio" };
const isImg = (f) => ["profile_picture", "banner_url", "image_url"].includes(f);

// Edit history of a group page (group + members). Group owners and admins get a Revert button.
export default function WikiHistory({ group, onReverted, refreshKey }) {
  const [rows, setRows] = useState(null);
  const [can, setCan] = useState(false);
  const [err, setErr] = useState(null);
  const load = () => api.wikiHistory(group).then((d) => { setRows(d.history); setCan(!!d.can_revert); }).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [group, refreshKey]);

  async function revert(id) {
    try { await api.wikiRevert(group, id); onReverted && onReverted(); load(); }
    catch (e) { setErr(e.message); }
  }
  if (err) return <p className="muted">{err}</p>;
  if (!rows) return null;
  if (rows.length === 0) return <p className="muted">No community edits yet.</p>;
  return (
    <div className="wiki-history">
      {rows.map((h) => (
        <div key={h.id} className="wiki-row">
          <div>
            <strong>{h.target || "Group"}</strong> · {FIELD[h.field] || h.field}
            {isImg(h.field)
              ? <span className="wiki-imgs">{h.old && <img src={h.old} alt="" />}{h.old && " → "}{h.new ? <img src={h.new} alt="" /> : "removed"}</span>
              : <div className="wiki-text"><s>{h.old || "—"}</s><br />{h.new || "—"}</div>}
            <div className="muted" style={{ fontSize: 12 }}>
              {new Date(h.ts * 1000).toLocaleString()} · {h.name || h.user}
            </div>
          </div>
          {can && <button className="secondary" onClick={() => revert(h.id)}>Revert</button>}
        </div>
      ))}
    </div>
  );
}
