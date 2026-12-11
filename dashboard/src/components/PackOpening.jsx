import { useState } from "react";
import PrismCard from "./PrismCard.jsx";

// Full-screen pack opening: every card starts face down; click one to flip it,
// or "Reveal all". Cards that complete a grid get a party badge.
export default function PackOpening({ title, cards, onClose }) {
  const [flipped, setFlipped] = useState(() => new Set());
  const flip = (i) => setFlipped((s) => new Set(s).add(i));
  const revealAll = () => {
    cards.forEach((_, i) => setTimeout(() => flip(i), i * 170));
  };
  const done = flipped.size === cards.length;
  const completed = cards.filter((c) => c.completed_grid);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal pack-modal" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        <div className="pack-cards">
          {cards.map((c, i) => (
            <div key={i} className={"flip" + (flipped.has(i) ? " is-flipped" : "")} onClick={() => flip(i)}
              style={{ "--pc": c.color || "#8b5cf6" }}>
              <div className="flip-inner">
                <div className="flip-face flip-back"><span>✦</span></div>
                <div className="flip-face flip-front"><PrismCard card={c} /></div>
              </div>
            </div>
          ))}
        </div>
        {done && completed.length > 0 && (
          <p className="pack-party">🎉 Grid completed: {completed.map((c) => `${c.member} (${c.version})`).join(", ")} — the Special Prism is unlocked!</p>
        )}
        <div className="modal-actions">
          {!done && <button className="secondary" onClick={revealAll}>Reveal all</button>}
          <button onClick={onClose}>{done ? "Done" : "Close"}</button>
        </div>
      </div>
    </div>
  );
}
