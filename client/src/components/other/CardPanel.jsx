import { Link } from "react-router-dom";

import HoloCard from "../reactbits/holocard/HoloCard";
import StaggeredPanel from "../reactbits/staggeredmenu/StaggeredPanel";
import { TypeBadge, StageBadge } from "./CardSymbols";
import { TYPES } from "./cardTypes";
import { foilFor } from "./cardFoil";
import { cardImage, assetUrl, assetFallback } from "../../api/tcgdex";
import Beams from "../reactbits/beams/Beams";

const FALLBACK = "#8b769f";

function shade(hex, amount) {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((digit) => digit + digit)
          .join("")
      : value;
  const packed = Number.parseInt(full, 16);
  return `#${[(packed >> 16) & 255, (packed >> 8) & 255, packed & 255]
    .map((channel) =>
      Math.round(channel * (1 - amount))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const CONDITION_LABELS = {
  NM: "Near Mint",
  LP: "Lightly Played",
  MP: "Moderately Played",
  HP: "Heavily Played",
  DMG: "Damaged",
};

const CONDITION_ORDER = Object.keys(CONDITION_LABELS);

function conditionLabel(condition) {
  if (!condition) return "Unrecorded";
  return CONDITION_LABELS[condition] ?? condition;
}

function conditionRank(condition) {
  const at = CONDITION_ORDER.indexOf(condition);
  return at === -1 ? CONDITION_ORDER.length : at;
}

function ownedLines(card, kind) {
  const copies = card.copies ?? [];
  if (kind === "wishlist") {
    return [
      { what: "Wanted / wishlisted", when: addedOn(copies[0]?.added_at) },
    ];
  }
  if (copies.length === 0) return [{ what: "Condition not recorded" }];
  if (copies.length === 1 && !copies[0].condition) {
    return [
      { what: "Condition not recorded", when: addedOn(copies[0].added_at) },
    ];
  }
  return [...copies]
    .sort((a, b) => conditionRank(a.condition) - conditionRank(b.condition))
    .map((copy) => ({
      what: `${copy.quantity} × ${conditionLabel(copy.condition)}`,
      when: addedOn(copy.added_at),
    }));
}

function addedOn(value) {
  if (!value) return null;
  const when = new Date(`${value.replace(" ", "T")}Z`);
  if (Number.isNaN(when.getTime())) return value;
  return when.toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Fact({ label, value }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="card-panel__fact sp-item">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function CardPanel({ card, kind, onClose }) {
  const palette = (card?.types ?? [])
    .map((type) => TYPES[type]?.colour)
    .filter(Boolean);
  const [first = FALLBACK, second = first] = palette;

  const base = palette.length ? palette : [FALLBACK];
  const curtain = [...base, shade(base[base.length - 1], 0.45)];

  const art = card ? cardImage(card.image_stem) : null;
  const printed = card?.set_symbol;

  return (
    <StaggeredPanel
      open={Boolean(card)}
      onClose={onClose}
      position="right"
      label={card ? `${card.name} details` : "Card details"}
      colors={curtain}
      className="card-panel"
    >
      {card && (
        <>
          <div className="card-panel__beams" aria-hidden="true">
            <Beams
              color={first}
              colorTwo={second}
              beamWidth={260}
              rotation={31}
              speed={0.45}
              glow={0.2}
              waveLength={300}
              depth={0.9}
              twist={0.1}
              grain={0.6}
              fillLight={0.7}
              variation={8}
              mouseInteraction={false}
              opacity={0.28}
            />
          </div>

          <div className="card-panel__body">
            <button
              type="button"
              className="card-panel__close sp-item"
              onClick={onClose}
            >
              Close
            </button>

            {art ? (
              <HoloCard
                className="sp-item"
                image={art}
                alt={card.name}
                width={220}
                {...foilFor(card)}
              />
            ) : (
              <img
                className="card-panel__art card-panel__art--back sp-item"
                src="/card-back.webp"
                alt={`${card.name} — no scan available`}
                loading="lazy"
                decoding="async"
              />
            )}

            <h2 className="card-panel__name sp-item">
              {card.name}
              {card.types?.length > 0 && (
                <span className="card-panel__types">
                  {card.types.map((type) => (
                    <TypeBadge
                      key={type}
                      type={type}
                      size="lg"
                      showLabel={false}
                    />
                  ))}
                </span>
              )}
            </h2>

            <p className="card-panel__setline sp-item">
              {card.era_logo ? (
                <img
                  className="card-panel__era"
                  src={assetUrl(card.era_logo)}
                  onError={assetFallback(card.era_logo)}
                  alt={card.era}
                  title={card.era}
                />
              ) : null}
              {printed ? (
                <img
                  className="card-panel__symbol"
                  src={assetUrl(printed)}
                  onError={assetFallback(printed)}
                  alt=""
                />
              ) : null}
              <span>{card.set_name}</span>
              {card.local_id && <span>· {card.local_id}</span>}
            </p>

            <div className="card-panel__owned sp-item">
              <span className="card-panel__owned-count">
                ×{card.quantity}
              </span>
              <div
                className="card-panel__owned-text"
                data-wishlist={kind === "wishlist" || undefined}
              >
                {ownedLines(card, kind).map((line) => (
                  <span className="card-panel__owned-line" key={line.what}>
                    <span>{line.what}</span>
                    {line.when ? (
                      <span className="card-panel__owned-when">
                        {line.when}
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
            </div>

            <dl className="card-panel__facts">
              <Fact label="Rarity" value={card.rarity} />
              <Fact
                label="Stage"
                value={card.stage ? <StageBadge stage={card.stage} /> : null}
              />
              <Fact label="HP" value={card.hp} />
              <Fact label="Category" value={card.category} />
              <Fact label="Illustrator" value={card.illustrator} />
            </dl>

            <Link
              to={`/card/${card.card_id}`}
              className="card-panel__full sp-item"
            >
              See the full card
            </Link>
          </div>
        </>
      )}
    </StaggeredPanel>
  );
}
