import { useId } from "react";

import "../styles/deck-shoe.css";

export default function DeckShoe({
  initialDecks = 6,
  remainingCards = 156,
  showReference = true,
}) {
  const patternId = useId();

  const totalCards = initialDecks * 52;

  const safeRemaining = Math.max(0, Math.min(totalCards, remainingCards));

  const fillRatio = totalCards > 0 ? safeRemaining / totalCards : 0;

  const maximumHeight = 180;

  const baseY = 218;

  const stackHeight = maximumHeight * fillRatio;

  const topY = baseY - stackHeight;

  const layerCount = safeRemaining;

  return (
    <div className="deck-shoe">
      <svg
        viewBox="0 0 340 270"
        role="img"
        aria-label="Contenitore virtuale delle carte"
        className="deck-shoe-svg"
      >
        <defs>
          <linearGradient
            id={`${patternId}-background`}
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stopColor="#202020" />

            <stop offset="100%" stopColor="#080808" />
          </linearGradient>

          <pattern
            id={`${patternId}-back`}
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <rect width="12" height="12" fill="#121212" />

            <path
              d="M0 0 L12 12 M12 0 L0 12"
              stroke="#db3eb1"
              strokeWidth="0.6"
              opacity="0.6"
            />
          </pattern>
        </defs>

        {/* Base */}

        <rect
          x="35"
          y="25"
          width="270"
          height="220"
          rx="12"
          fill={`url(#${patternId}-background)`}
          stroke="#292929"
        />

        {/* Container */}

        <rect
          x="75"
          y="38"
          width="190"
          height="180"
          rx="4"
          fill="#080808"
          stroke="#555"
        />

        {/* Maximum capacity reference */}

        {showReference && (
          <>
            <path
              d="M65 38 H52 V218 H65"
              fill="none"
              stroke="#929292"
              strokeWidth="1.5"
            />

            <text
              x="42"
              y="128"
              fill="#929292"
              fontSize="9"
              textAnchor="middle"
              transform="rotate(-90 42 128)"
            >
              CAPACITÀ MASSIMA
            </text>
          </>
        )}

        {/* Cards */}

        {Array.from({ length: layerCount }, (_, index) => {
          const y = baseY - ((index + 1) / layerCount) * stackHeight;

          return (
            <line
              key={index}
              x1="84"
              y1={y}
              x2="256"
              y2={y}
              stroke={index % 2 === 0 ? "#f5f5f5" : "#b0b0b0"}
              strokeWidth={maximumHeight / totalCards}
            />
          );
        })}

        {/* Top card */}

        {safeRemaining > 0 && (
          <>
            <path
              d={`
                M84 ${topY}
                L99 ${topY - 12}
                H271
                L256 ${topY}
                Z
              `}
              fill={`url(#${patternId}-back)`}
              stroke="#db3eb1"
              strokeWidth="1.2"
            />

            <text
              x="177"
              y={topY - 3}
              fill="#41b6e6"
              textAnchor="middle"
              fontSize="9"
              fontWeight="bold"
            >
              21
            </text>
          </>
        )}

        {/* Transparent front */}

        <rect
          x="75"
          y="38"
          width="190"
          height="180"
          rx="4"
          fill="#41b6e6"
          fillOpacity="0.05"
          stroke="#41b6e6"
          strokeWidth="1.5"
        />

        {/* Bottom rail */}

        <rect x="67" y="218" width="206" height="8" rx="3" fill="#db3eb1" />

        <text
          x="170"
          y="239"
          textAnchor="middle"
          fill="#929292"
          fontSize="9"
          letterSpacing="2"
        >
          BLACKJACK TRAINER
        </text>
      </svg>
    </div>
  );
}
