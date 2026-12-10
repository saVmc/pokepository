import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Stepper, { Step } from "../reactbits/stepper/Stepper";
import BorderGlow from "../reactbits/borderglow/BorderGlow";
import HoloCard from "../reactbits/holocard/HoloCard";
import { foilFor } from "./cardFoil";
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
  card,
}) {
  const dialog = useRef(null);
  const navigate = useNavigate();
  const [binders, setBinders] = useState([]);
  const [binderId, setBinderId] = useState(null);
  const [condition, setCondition] = useState("NM");
  const [step, setStep] = useState(MODES[mode]?.first ?? 1);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState([]);
  const [searched, setSearched] = useState("");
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

  const close = () => dialog.current.close();

  useEffect(() => {
    const term = query.trim();
    if (mode !== "quick" || !term) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setSearching(true);
      setError("");
      fetch(`/api/search?q=${encodeURIComponent(term)}&sort=release`, {
        signal: controller.signal,
      })
        .then((reply) => {
          if (!reply.ok) throw new Error(`Request failed (${reply.status})`);
          return reply.json();
        })
        .then((data) => {
          setHits(data.results);
          setSearched(term);
          setSearching(false);
        })
        .catch((cause) => {
          if (cause.name === "AbortError") return;
          setError(cause.message);
          setSearching(false);
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, mode]);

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
      .then(() => {
        close();
        if (binderId) navigate(`/binder/${binderId}`);
      })
      .catch((cause) => {
        setError(cause.message);
        setStatus("error");
      });
  };

  const names = [...new Set(hits.map((hit) => hit.name))];
  const printings = hits.filter((hit) => hit.name === pickedName);
  const shownName = mode === "quick" ? (picked?.name ?? pickedName) : cardName;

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
          <div className="add-card__search">
            <input
              type="search"
              value={query}
              placeholder="Pikachu…"
              aria-label="Card name"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {searching && <p>Searching…</p>}
          {!searching && searched === query.trim() && hits.length === 0 && (
            <p>Nothing found :C try a shorter name?</p>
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
          <p>
            Every printing of {pickedName} I could find (I looked very hard!!)
          </p>
          <ul className="add-card__printings">
            {printings.map((hit) => (
              <li key={hit.card_id}>
                <button
                  type="button"
                  className="add-card__printing"
                  aria-pressed={hit.card_id === picked?.card_id}
                  onClick={() => setPicked(hit)}
                >
                  <img
                    className="add-card__thumb"
                    src={
                      hit.image_stem
                        ? cardImage(hit.image_stem, "low.webp")
                        : "/card-back.webp"
                    }
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="add-card__printing-text">
                    <strong>{hit.set_name}</strong>
                    <span>{hit.local_id}</span>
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

  const previewStem = mode === "quick" ? picked?.image_stem : card?.image;
  const previewArt = previewStem ? cardImage(previewStem) : null;
  const previewFoil = foilFor((mode === "quick" ? picked : card) ?? {});

  const conditionStep = (
    <Step title="Condition" key="condition">
      <h3>What condition?</h3>
      <div className="add-card__split">
        <div className="add-card__split-art">
          {previewArt ? (
            <HoloCard
              image={previewArt}
              alt={shownName ?? ""}
              width={180}
              {...previewFoil}
            />
          ) : (
            <img
              className="add-card__split-back"
              src="/card-back.webp"
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
        </div>

        <div className="add-card__split-pick">
          <p>Cmon be honest! No point in lying to yourself :]</p>
          <ul className="add-card__conditions add-card__conditions--stack">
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
        </div>
      </div>
    </Step>
  );

  const binderStep = (
    <Step title="Binder" key="binder">
      <h3>Which {mode === "wishlist" ? "wishlist" : "binder"}?</h3>
      {status === "loading" && <p>Loading…</p>}
      {status === "empty" && (
        <p>
          No {mode === "wishlist" ? "wishlist" : "collection"} binders yet :C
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
        <Stepper
          frame={false}
          width={560}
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

        {status === "error" && (
          <p className="add-card__error" role="alert">
            {error}
          </p>
        )}
      </BorderGlow>
    </dialog>
  );
}
