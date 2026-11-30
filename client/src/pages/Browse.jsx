import { useState } from "react";

import PokemonGrid from "../components/other/PokemonGrid";
import SeriesGrid from "../components/other/SeriesGrid";

const SET_SYMBOL = "https://assets.tcgdex.net/en/bw/bw5/symbol.png";

const MODES = [
  { id: "pokemon", label: "By Pokémon" },
  { id: "era", label: "By era" },
];

function Pokeball() {
  return (
    <svg
      className="browse-modes__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h6" />
      <path d="M15.5 12h6" />
      <circle cx="12" cy="12" r="3.2" />
    </svg>
  );
}

const MODE_KEY = "pokepository:browse-mode";

function readMode() {
  try {
    const saved = localStorage.getItem(MODE_KEY);
    return MODES.some((entry) => entry.id === saved) ? saved : "pokemon";
  } catch {
    return "pokemon";
  }
}

export default function Browse() {
  const [mode, setMode] = useState(readMode);

  const chooseMode = (id) => {
    setMode(id);
    try {
      localStorage.setItem(MODE_KEY, id);
    } catch {
      /* storage unavailable */
    }
  };
  return (
    <main className="page">
      <h1 className="page__title">Browse</h1>

      <div className="browse-modes" role="tablist" aria-label="Browse mode">
        {MODES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            id={`browse-tab-${entry.id}`}
            aria-selected={mode === entry.id}
            aria-controls={`browse-panel-${entry.id}`}
            className="browse-modes__tab"
            onClick={() => chooseMode(entry.id)}
          >
            {entry.id === "pokemon" ? (
              <Pokeball />
            ) : (
              <img
                className="browse-modes__icon browse-modes__icon--symbol"
                src={SET_SYMBOL}
                alt=""
              />
            )}
            {entry.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`browse-panel-${mode}`}
        aria-labelledby={`browse-tab-${mode}`}
      >
        {mode === "pokemon" ? <PokemonGrid /> : <SeriesGrid />}
      </div>
    </main>
  );
}
