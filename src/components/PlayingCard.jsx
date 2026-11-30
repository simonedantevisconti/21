import { CARD_BACK } from "../data/cards";

import "../styles/playing-card.css";

export default function PlayingCard({
  card = null,
  faceDown = false,
  size = "medium",
  animated = false,
  className = "",
}) {
  const isFaceDown = faceDown || !card;

  const image = isFaceDown ? CARD_BACK : card.image;

  const alt = isFaceDown ? "Dorso della carta" : card.name;

  return (
    <div
      className={[
        "playing-card",
        `playing-card--${size}`,
        animated ? "playing-card--animated" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <img
        key={image}
        src={image}
        alt={alt}
        className="playing-card-image"
        draggable={false}
      />
    </div>
  );
}
