import { useEffect, useRef, useState } from "react";

import Stepper, { Step } from "../reactbits/stepper/Stepper";
import BorderGlow from "../reactbits/borderglow/BorderGlow";
import { cardImage } from "../../api/tcgdex";

const CONDITIONS = [
  { value: "NM", label: "Near Mint" },
  { value: "LP", label: "Lightly Played" },
  { value: "MP", label: "Moderately Played" },
  { value: "HP", label: "Heavily Played" },
  { value: "DMG", label: "Damaged" },
];

const MODES = {
  quick: {
    accent: "#a35ecf",
    glow: "282 60 74",
    kind: "collection",
    verb: "Add to binder",
    done: "Added to",
    first: 1,
  },
  collection: {
    accent: "#35c759",
    glow: "142 60 50",
    kind: "collection",
    verb: "Add to binder",
    done: "Added to",
    first: 3,
  },
  wishlist: {
    accent: "#ffd76a",
    glow: "44 100 60",
    kind: "wishlist",
    verb: "Add to wishlist",
    done: "Wishlisted in",
    first: 4,
  },
};

export default function AddCardDialog({
  mode,
  onClose,
  cardId,
  cardName,
  setName,
}) {
  const dialog = useRef(null);
  const [binders, setBinders] = useState([]);
  const [binderId, setBinderId] = useState(null);
  const [condition, setCondition] = useState("NM");
  const [step, setStep] = useState(MODES[mode]?.first ?? 1);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState([]);
  const [searching, setSearching] = useState(false);
  const [pickedName, setPickedName] = useState(null);
  const [picked, setPicked] = useState(null);

  const theme = MODES[mode] ?? MODES.collection;
  const locked = theme.first - 1;

  useEffect(() => {
    if (!mode) return undefined;
    dialog.current.showModal();

    const controller = new AbortController();
    fetch(`/api/binders?kind=${MODES[mode].kind}`, {
      signal: controller.signal,
    })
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

  const close = () => {
    dialog.current.close();
    onClose();
  };

  const search = (term) => {
    if (!term.trim()) return;
    setSearching(true);
    setError("");
    fetch(`/api/search?q=${encodeURIComponent(term.trim())}&sort=release`)
      .then((reply) => {
        if (!reply.ok) throw new Error(`Request failed (${reply.status})`);
        return reply.json();
      })
      .then((data) => {
        setHits(data.results);
        setSearching(false);
      })
      .catch((cause) => {
        setError(cause.message);
        setSearching(false);
      });
  };

  const submit = () => {
    const id = mode === "quick" ? picked?.card_id : cardId;
    if (!binderId || !id) return;
    setStatus("saving");
    fetch("/api/binder-cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        binder_id: binderId,
        card_id: id,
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

  const chosen = binders.find((entry) => entry.binder_id === binderId);
  const names = [...new Set(hits.map((hit) => hit.name))];
  const printings = hits.filter((hit) => hit.name === pickedName);
  const shownName = mode === "quick" ? (picked?.name ?? pickedName) : cardName;
  const shownSet = mode === "quick" ? picked?.set_name : setName;

  const canAdvance =
    (step === 1 && (mode !== "quick" || pickedName)) ||
    (step === 2 && (mode !== "quick" || picked)) ||
    step > 2;

  const pokemonStep = (
    <Step title="Pokémon" key="pokemon">
      <h3>Which Pokémon?</h3>
      {mode === "quick" ? (
        <>
          <p>Putting the name on the card is easiest :)</p>
          <form
            className="add-card__search"
            onSubmit={(event) => {
              event.preventDefault();
              search(query);
            }}
          >
            <input
              type="search"
              value={query}
              placeholder="Pikachu…"
              aria-label="Card name"
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit">Search</button>
          </form>
          {searching && <p>Searching…</p>}
          {!searching && hits.length === 0 && query && (
            <p>Nothing found — try a shorter name.</p>
          )}
          <ul className="add-card__names">
            {names.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  className="add-card__condition"
                  aria-pressed={name === pickedName}
                  onClick={() => {
                    setPickedName(name);
                    setPicked(null);
                  }}
                >
                  <span>{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>Picked from this card's page: {cardName}.</p>
      )}
    </Step>
  );

  const expansionStep = (
    <Step title="Set" key="set">
      <h3>Which set?</h3>
      {mode === "quick" ? (
        <>
          <p>Every printing of {pickedName} I could find.</p>
          <ul className="add-card__printings">
            {printings.map((hit) => (
              <li key={hit.card_id}>
                <button
                  type="button"
                  className="add-card__printing"
                  aria-pressed={hit.card_id === picked?.card_id}
                  onClick={() => setPicked(hit)}
                >
                  {hit.image_stem ? (
                    <img
                      className="add-card__thumb"
                      src={cardImage(hit.image_stem, "low.webp")}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="add-card__thumb" aria-hidden="true" />
                  )}
                  <span className="add-card__printing-text">
                    <strong>{hit.set_name}</strong>
                    <span>
                      {hit.local_id}
                      {hit.rarity ? ` · ${hit.rarity}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>Picked from this card's page: {setName ?? "this set"}.</p>
      )}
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

  const binderStep = (
    <Step title="Binder" key="binder">
      <h3>Which {mode === "wishlist" ? "wishlist" : "binder"}?</h3>
      {status === "loading" && <p>Loading…</p>}
      {status === "empty" && (
        <p>
          No {mode === "wishlist" ? "wishlist" : "collection"} binders yet — make
          one first.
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

  return (
    <dialog
      ref={dialog}
      className="add-dialog"
      onClose={onClose}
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
              {shownName}
              {shownSet ? ` (${shownSet})` : ""} is in your{" "}
              {mode === "wishlist" ? "wants" : "binder"}.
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
            nextButtonProps={canAdvance ? {} : { disabled: true }}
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
  );
}
