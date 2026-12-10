import { useState } from "react";

import AddCardDialog from "./AddCardDialog";

const STAR =
  "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z";

function Star() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d={STAR} fill="currentColor" />
    </svg>
  );
}

function CardStack() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <rect
        x="9"
        y="5"
        width="16"
        height="22"
        rx="3"
        fill="currentColor"
        opacity="0.45"
      />
      <rect x="4" y="8" width="16" height="22" rx="3" fill="currentColor" />
      <path
        d="M8 19h8M12 15v8"
        stroke="#0b1a0d"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AddCard({ cardId, cardName, setName, card }) {
  const [mode, setMode] = useState(null);

  return (
    <>
      <div className="add-card">
        <button
          type="button"
          className="add-card__cta add-card__cta--wishlist"
          onClick={() => setMode("wishlist")}
        >
          <Star />
          <span>Add to Wishlist</span>
          <Star />
        </button>

        <button
          type="button"
          className="add-card__cta add-card__cta--binder"
          onClick={() => setMode("collection")}
        >
          <CardStack />
          <span>Add to Binder</span>
        </button>
      </div>

      <AddCardDialog
        key={mode ?? "idle"}
        mode={mode}
        onClose={() => setMode(null)}
        cardId={cardId}
        cardName={cardName}
        setName={setName}
        card={card}
      />
    </>
  );
}
