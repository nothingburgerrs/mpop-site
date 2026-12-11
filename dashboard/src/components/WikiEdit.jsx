import { useState } from "react";
import ImageField from "./ImageField.jsx";
import { api } from "../lib/api.js";

// Community edit panel for the wiki. Anyone signed in can fill in or fix a group's
// or member's picture and bio; every change is logged and can be reverted.
// props: group (name), member (member object or null), data (current public group), onSaved()
export default function WikiEdit({ group, member, data, onSaved, onClose }) {
  const isGroup = !member;
  const [text, setText] = useState(isGroup ? (data.description || "") : (member.bio || ""));
  const [korean, setKorean] = useState(data.korean_name || "");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function saveText() {
    setBusy(true); setMsg(null);
    try {
      const r = isGroup
        ? await api.wikiEditGroup(group, { description: text, korean_name: korean })
        : await api.wikiEditMember(group, member.name, { bio: text });
      setMsg(r.changed ? "Saved. Thanks for contributing!" : "Nothing changed.");
      if (r.changed) onSaved();
    } catch (e) { setMsg(e.message); }
    finally { setBusy(false); }
  }
  const up = async (fn) => { await fn(); onSaved(); setMsg("Image saved. Thanks for contributing!"); };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal wiki-modal" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>Edit {isGroup ? group : member.name}</h3>
        <p className="muted" style={{ fontSize: 13 }}>
          Help fill in missing info. All changes are recorded in the page history, so mistakes and bad edits can be undone.
        </p>
        {isGroup ? (
          <>
            <ImageField label="Profile picture" aspect={1} value={data.profile_picture}
              onUpload={(b) => up(() => api.wikiUploadGroup(group, "profile_picture", b))} />
            <ImageField label="Banner" aspect={3} value={data.banner_url}
              onUpload={(b) => up(() => api.wikiUploadGroup(group, "banner_url", b))} />
            <div className="form-row">
              <label>Korean name</label>
              <input type="text" value={korean} maxLength={60} onChange={(e) => setKorean(e.target.value)} />
            </div>
          </>
        ) : (
          <ImageField label="Photo" aspect={3 / 4} value={member.image_url}
            onUpload={(b) => up(() => api.wikiUploadMember(group, member.name, b))} />
        )}
        <div className="form-row">
          <label>{isGroup ? "Description" : "Bio"}</label>
          <textarea rows={4} value={text} maxLength={isGroup ? 600 : 300} onChange={(e) => setText(e.target.value)} />
        </div>
        {msg && <p className="muted">{msg}</p>}
        <div className="modal-actions">
          <button className="secondary" onClick={onClose}>Close</button>
          <button disabled={busy} onClick={saveText}>Save text</button>
        </div>
      </div>
    </div>
  );
}
