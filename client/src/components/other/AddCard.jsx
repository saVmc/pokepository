import { useEffect, useRef, useState } from "react";

import Stepper, { Step } from "../reactbits/stepper/Stepper";
import BorderGlow from "../reactbits/borderglow/BorderGlow";

const CONDITIONS = [
  { value: "NM", label: "Near Mint" },
  { value: "LP", label: "Lightly Played" },
  { value: "MP", label: "Moderately Played" },
  { value: "HP", label: "Heavily Played" },
  { value: "DMG", label: "Damaged" },
];

const MODES = {
  collection: {
    accent: "#35c759",
    glow: "142 60 50",
    verb: "Add to binder",
    done: "Added to",
  },
  wishlist: {
    accent: "#ffd76a",
    glow: "44 100 60",
    verb: "Add to wishlist",
    done: "Wishlisted in",
  },
};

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

const FIRST_STEP = { collection: 3, wishlist: 4 };

export default function AddCard({ cardId, cardName, setName }) {
  const dialog = useRef(null);
  const [mode, setMode] = useState(null);
  const [binders, setBinders] = useState([]);
  const [binderId, setBinderId] = useState(null);
  const [condition, setCondition] = useState("NM");
  const [step, setStep] = useState(3);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!mode) return undefined;
    const controller = new AbortController();
    fetch(`/api/binders?kind=${mode}`, { signal: controller.signal })
      .then((reply) => {
        if (!reply.ok) throw new Error(`Request failed (${reply.status})`);
        return reply.json();
      })
      .then((list) => {
        setBinders(list);
        setBinderId(list[0]?.binder_id ?? null);
        setStatus(list.length ? "ready" : "empty");
      })
      .catch((cause) => {
        if (cause.name === "AbortError") return;
        setError(cause.message);
        setStatus("error");
      });
    return () => controller.abort();
  }, [mode]);

  const open = (next) => {
    setMode(next);
    setError("");
    setCondition("NM");
    setStep(FIRST_STEP[next]);
    setStatus("loading");
    dialog.current.showModal();
  };

  const close = () => {
    dialog.current.close();
    setMode(null);
    setStatus("idle");
  };

  const submit = () => {
    if (!binderId) return;
    setStatus("saving");
    fetch("/api/binder-cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        binder_id: binderId,
        card_id: cardId,
        condition: mode === "wishlist" ? null : condition,
      }),
    })
      .then((reply) => {
        if (!reply.ok) throw new Error(`Request failed (${reply.status})`);
        return reply.json();
      })
      .then(() => setStatus("saved"))
      .catch((cause) => {
        setError(cause.message);
        setStatus("error");
      });
  };

  const theme = MODES[mode] ?? MODES.collection;
  const locked = (FIRST_STEP[mode] ?? 3) - 1;
  const chosen = binders.find((entry) => entry.binder_id === binderId);

  const pokemonStep = (
    <Step title="Pokémon" key="pokemon">
      <h3>Which Pokémon?</h3>
      <p>Picked from this card's page: {cardName}.</p>
    </Step>
  );

  const expansionStep = (
    <Step title="Set" key="set">
      <h3>Which set?</h3>
      <p>Picked from this card's page: {setName ?? "this set"}.</p>
    </Step>
  );

  const binderStep = (
    <Step title="Binder" key="binder">
      <h3>Which {mode === "wishlist" ? "wishlist" : "binder"}?</h3>
      {status === "loading" && <p>Loading…</p>}
      {status === "empty" && (
        <p>
          No {mode === "wishlist" ? "wishlist" : "collection"} binders yet —
          make one first.
        </p>
      )}
      <ul className="add-card__binders">
        {binders.map((entry) => (
          <li key={entry.binder_id}>
            <button
              type="button"
              className="add-card__binder"
              aria-pressed={entry.binder_id === binderId}
              style={{ "--binder-colour": entry.colour ?? "#8b769f" }}
              onClick={() => setBinderId(entry.binder_id)}
            >
              <span className="add-card__swatch" aria-hidden="true" />
              <span className="add-card__binder-name">{entry.name.trim()}</span>
              <span className="add-card__binder-count">
                {entry.total_cards} cards
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Step>
  );

  const conditionStep = (
    <Step title="Condition" key="condition">
      <h3>What condition?</h3>
      <p>Cmon be honest! No point in lying to yourself :]</p>
      <ul className="add-card__conditions">
        {CONDITIONS.map((entry) => (
          <li key={entry.value}>
            <button
              type="button"
              className="add-card__condition"
              aria-pressed={entry.value === condition}
              onClick={() => setCondition(entry.value)}
            >
              <strong>{entry.value}</strong>
              <span>{entry.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </Step>
  );

  return (
    <>
      <div className="add-card">
        <button
          type="button"
          className="add-card__cta add-card__cta--wishlist"
          onClick={() => open("wishlist")}
        >
          <Star />
          <span>Add to Wishlist</span>
          <Star />
        </button>

        <button
          type="button"
          className="add-card__cta add-card__cta--binder"
          onClick={() => open("collection")}
        >
          <CardStack />
          <span>Add to Binder</span>
        </button>
      </div>

      <dialog
        ref={dialog}
        className="add-dialog"
        onClose={() => {
          setMode(null);
          setStatus("idle");
        }}
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
      >
        <BorderGlow
          key={mode}
          className="add-dialog__glow"
          animated
          borderRadius={24}
          backgroundColor="#181425"
          glowColor={theme.glow}
          glowRadius={30}
          glowIntensity={0.65}
          fillOpacity={0.28}
          coneSpread={22}
          edgeSensitivity={50}
          colors={[theme.accent, "#c47ddd", "#6f5a9c"]}
        >
          {status === "saved" ? (
            <div className="add-card__done">
              <h3>
                {theme.done} {chosen?.name.trim()}
              </h3>
              <p>
                {cardName} is in your {mode === "wishlist" ? "wants" : "binder"}
                .
              </p>
              <button type="button" className="add-card__close" onClick={close}>
                Done
              </button>
            </div>
          ) : (
            <Stepper
              frame={false}
              theme="dark"
              accentColor={theme.accent}
              backButtonText="Back"
              nextButtonText="Continue"
              completeButtonText={theme.verb}
              disableStepIndicators
              step={step}
              onStepChange={(next) => setStep(Math.max(next, locked + 1))}
              onFinalStepCompleted={submit}
              backButtonProps={
                step <= locked + 1 ? { className: "add-card__back-off" } : {}
              }
            >
              {[pokemonStep, expansionStep, conditionStep, binderStep]}
            </Stepper>
          )}

          {status === "error" && (
            <p className="add-card__error" role="alert">
              {error}
            </p>
          )}
        </BorderGlow>
      </dialog>
    </>
  );
}
