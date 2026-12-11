import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import PackOpening from "../components/PackOpening.jsx";

const fmt = (n) => (n || 0).toLocaleString();

// The Prism store: free daily pulls, random packs, and card frames.
// Everything costs in-game pesos; packs are always random.
export default function Store({ notify }) {
  const [eco, setEco] = useState(null);          // balance, free pulls, packs, equipped frame
  const [frames, setFrames] = useState(null);
  const [previews, setPreviews] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(null);   // "pack:5" | "frame:gold"
  const [opening, setOpening] = useState(null);         // { title, cards }

  useEffect(() => {
    api.storeFrames().then((d) => { setFrames(d.frames); setEco(d); }).catch((e) => setError(e.message));
    api.storeFramePreviews().then((d) => setPreviews(d.previews)).catch(() => setPreviews({}));
  }, []);

  if (error) return <p className="muted">{error}</p>;
  if (!eco || !frames) return <p className="muted">Loading…</p>;

  const run = async (fn, onOk) => {
    if (busy) return;
    setBusy(true); setConfirming(null);
    try { onOk(await fn()); }
    catch (e) { notify && notify({ message: e.message, error: true }); }
    finally { setBusy(false); }
  };

  const keepEco = (d) => setEco((old) => ({ ...old, balance: d.balance, free_pulls_left: d.free_pulls_left,
    equipped_frame: d.equipped_frame, free_pulls_per_day: d.free_pulls_per_day }));

  const doPull = () => run(() => api.storePull(), (d) => {
    keepEco(d); setOpening({ title: "Free pull", cards: d.cards });
  });
  const doPack = (size) => run(() => api.storePack(size), (d) => {
    keepEco(d); setOpening({ title: `${size}-card pack`, cards: d.cards });
  });
  const doBuyFrame = (id) => run(() => api.buyFrame(id), (d) => {
    keepEco(d); setFrames(d.frames); notify && notify({ message: d.message });
  });
  const doEquip = (id) => run(() => api.equipFrame(id), (d) => {
    keepEco(d); setFrames(d.frames); notify && notify({ message: d.message });
  });

  const ask = (key, action) => (confirming === key ? action() : setConfirming(key));
  const cheapest = Math.min(...eco.packs.map((p) => p.price / p.size));

  return (
    <>
      <h2>Store</h2>
      <p className="subtitle">Spend pesos on random Prism packs and card frames. <Link to="/collection">See your collection →</Link></p>
      <div className="stat-row">
        <div className="stat"><div className="stat-n">{fmt(eco.balance)}</div><div className="stat-l">pesos</div></div>
        <div className="stat"><div className="stat-n">{eco.free_pulls_left}/{eco.free_pulls_per_day}</div><div className="stat-l">free pulls left today</div></div>
      </div>

      <section className="pg-section">
        <h3>Free daily pulls</h3>
        <p className="muted">{eco.free_pulls_per_day} free random Prisms every day (resets at midnight, Argentina time).</p>
        <button disabled={busy || eco.free_pulls_left <= 0} onClick={doPull}>
          {eco.free_pulls_left > 0 ? `Pull a Prism (${eco.free_pulls_left} left)` : "No free pulls left today"}
        </button>
      </section>

      <section className="pg-section">
        <h3>Packs</h3>
        <p className="muted">Every card in a pack is random — you can get duplicates. Bigger packs cost less per card.</p>
        <div className="pack-tiles">
          {eco.packs.map((p) => {
            const key = `pack:${p.size}`;
            const can = eco.balance >= p.price;
            return (
              <div key={p.size} className="pack-tile">
                <div className="pack-art">✦</div>
                <div className="pack-size">{p.size} card{p.size > 1 ? "s" : ""}</div>
                <div className="pack-price">{fmt(p.price)}</div>
                <div className="muted pack-each">{fmt(Math.round(p.price / p.size))} each{p.price / p.size === cheapest && p.size > 1 ? " · best value" : ""}</div>
                <button disabled={busy || !can} onClick={() => ask(key, () => doPack(p.size))}>
                  {!can ? "Not enough pesos" : confirming === key ? "Click again to confirm" : "Buy & open"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="pg-section">
        <h3>Card frames</h3>
        <p className="muted">Frames show on your cards in Discord (/pull, /pack, /viewprism). Buy once, keep forever. Equip any frame you own.</p>
        <div className="frame-grid">
          {frames.map((f) => {
            const key = `frame:${f.id}`;
            const can = eco.balance >= f.price;
            return (
              <div key={f.id} className={"frame-tile" + (f.equipped ? " is-eq" : "")}>
                <div className="frame-preview">
                  {previews && previews[f.id] ? <img src={previews[f.id]} alt={f.label} />
                    : <div className="frame-wait">{previews ? f.emoji : "…"}</div>}
                </div>
                <div className="frame-name">{f.emoji} {f.label}</div>
                <div className="muted frame-desc">{f.desc}</div>
                {f.equipped ? <span className="badge">equipped</span>
                  : f.owned ? <button className="secondary" disabled={busy} onClick={() => doEquip(f.id)}>Equip</button>
                  : <button disabled={busy || !can} onClick={() => ask(key, () => doBuyFrame(f.id))}>
                      {!can ? `${fmt(f.price)} — not enough` : confirming === key ? "Click again to confirm" : `Buy · ${fmt(f.price)}`}
                    </button>}
              </div>
            );
          })}
        </div>
      </section>

      {opening && <PackOpening title={opening.title} cards={opening.cards} onClose={() => setOpening(null)} />}
    </>
  );
}
