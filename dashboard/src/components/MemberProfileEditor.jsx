import { useState } from "react";

// Gender, nationality, birth year, positions and traits for one member.
// Everything is saved together with one button; the bot validates the rules
// (max positions/traits, one Leader and one Center per group) and the error is shown.
export default function MemberProfileEditor({ member, options, onSave }) {
  const [gender, setGender] = useState(member.gender || "");
  const [nationality, setNationality] = useState(member.nationality || "");
  const [birthYear, setBirthYear] = useState(member.birth_year ? String(member.birth_year) : "");
  const [positions, setPositions] = useState(member.positions || []);
  const [traits, setTraits] = useState(member.traits || []);
  const [saving, setSaving] = useState(false);

  const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const dirty =
    gender !== (member.gender || "") ||
    nationality !== (member.nationality || "") ||
    birthYear !== (member.birth_year ? String(member.birth_year) : "") ||
    !same(positions, member.positions || []) ||
    !same(traits, member.traits || []);

  const toggle = (list, setList, value, max) => {
    if (list.includes(value)) setList(list.filter((x) => x !== value));
    else if (list.length < max) setList([...list, value]);
  };

  async function submit(e) {
    e.preventDefault();
    const changes = {};
    if (gender !== (member.gender || "") && gender) changes.gender = gender;
    if (nationality !== (member.nationality || "")) changes.nationality = nationality;
    if (birthYear !== (member.birth_year ? String(member.birth_year) : "") && birthYear) changes.birth_year = birthYear;
    if (!same(positions, member.positions || [])) changes.positions = positions;
    if (!same(traits, member.traits || [])) changes.traits = traits;
    if (!Object.keys(changes).length) return;
    setSaving(true);
    try { await onSave(changes); } finally { setSaving(false); }
  }

  const chip = (active, disabled) => ({
    padding: "5px 11px", borderRadius: 999, fontSize: 13, cursor: disabled ? "not-allowed" : "pointer",
    border: `1px solid ${active ? "var(--accent)" : "var(--border, #3a3a4a)"}`,
    background: active ? "var(--accent)" : "transparent", color: active ? "#fff" : "inherit",
    opacity: disabled && !active ? 0.45 : 1,
  });

  return (
    <form onSubmit={submit} style={{ marginTop: 14 }}>
      <div className="title" style={{ fontSize: 15, marginBottom: 8 }}>Profile</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <div className="form-row" style={{ flex: "1 1 130px" }}>
          <label>Gender</label>
          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="">—</option>
            <option value="f">Female</option>
            <option value="m">Male</option>
          </select>
        </div>
        <div className="form-row" style={{ flex: "2 1 170px" }}>
          <label>Nationality</label>
          <input type="text" value={nationality} placeholder="e.g. Korean" onChange={(e) => setNationality(e.target.value)} />
        </div>
        <div className="form-row" style={{ flex: "1 1 130px" }}>
          <label>Birth year</label>
          <input type="number" value={birthYear} placeholder="e.g. 2005" onChange={(e) => setBirthYear(e.target.value)} />
        </div>
      </div>
      <div className="hint">
        The youngest member is the <strong>maknae</strong> automatically once every member has a birth year.
        {options.maknae ? <> Right now: <strong>{options.maknae}</strong>.</> : null}
      </div>

      <div className="form-row">
        <label>Positions <span className="muted">(up to {options.max_positions})</span></label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {options.positions.map((p) => {
            const active = positions.includes(p);
            return (
              <button type="button" key={p} style={chip(active, positions.length >= options.max_positions)}
                onClick={() => toggle(positions, setPositions, p, options.max_positions)}>{p}</button>
            );
          })}
        </div>
        <div className="hint">Only one {options.unique_positions.join(" and one ")} per group.</div>
      </div>

      <div className="form-row">
        <label>Traits <span className="muted">(up to {options.max_traits})</span></label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {options.traits.map((t) => {
            const active = traits.includes(t.name);
            return (
              <button type="button" key={t.name} title={t.desc} style={chip(active, traits.length >= options.max_traits)}
                onClick={() => toggle(traits, setTraits, t.name, options.max_traits)}>{t.name}</button>
            );
          })}
        </div>
        <div className="hint">{traits.map((n) => options.traits.find((t) => t.name === n)?.desc).filter(Boolean).join(" · ") || "Hover a trait to see what it does."}</div>
      </div>

      <button type="submit" disabled={!dirty || saving}>{saving ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
