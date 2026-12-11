import SmartImg from "./SmartImg.jsx";

// One collectible Prism, drawn in CSS from the owned-card data (art, member, group,
// version, number, serial). Tinted with the version's colour. The Discord bot draws
// the fancy animated frames; this is the lightweight web version.
export default function PrismCard({ card, onClick }) {
  return (
    <div className="pcard" style={{ "--pc": card.color || "#8b5cf6" }} onClick={onClick}>
      <div className="pcard-art">
        <SmartImg src={card.art_url} fallback={<div className="pcard-art-fallback">?</div>} />
        {card.locked && <span className="pcard-lock" title="Locked: part of a completed grid">🔒</span>}
        {card.completed_grid && <span className="pcard-party" title="Completed a grid!">🎉</span>}
      </div>
      <div className="pcard-info">
        <div className="pcard-member">{card.member}</div>
        <div className="pcard-sub">{card.group} · {card.version}</div>
        <div className="pcard-serial"><span>{card.number}</span> <span>{card.serial}</span></div>
      </div>
    </div>
  );
}
