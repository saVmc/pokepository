import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import MagicBento from "../components/reactbits/magicbento/MagicBento";
import Carousel from "../components/reactbits/carousel/Carousel";
import StrokeText from "../components/reactbits/stroketext/StrokeText";
import SpecularButton from "../components/reactbits/specularbutton/SpecularButton";
import { TypeBadge } from "../components/other/CardSymbols";
import { TYPES } from "../components/other/cardTypes";
import { cardImage } from "../api/tcgdex";
import { useAccount } from "../account";

const ACCENT = "#a35ecf";
const EMPTY = {
  totals: {},
  recent: [],
  types: [],
  top: [],
  rarity: [],
  sets: [],
};

function Bars({ rows, label, tint }) {
  if (rows.length === 0) return <p className="home-empty">Nothing here yet!</p>;
  const most = Math.max(...rows.map((row) => row.value));
  return (
    <ul className="home-bars">
      {rows.map((row) => (
        <li key={row.key}>
          <span className="home-bars__name">{row.name}</span>
          <span className="home-bars__track">
            <span
              className="home-bars__fill"
              style={{
                width: `${Math.max(6, (row.value / most) * 100)}%`,
                background: tint?.(row) ?? ACCENT,
              }}
            />
          </span>
          <span className="home-bars__value">{row.value}</span>
        </li>
      ))}
      <li className="home-bars__label">{label}</li>
    </ul>
  );
}

export default function Home() {
  const { user } = useAccount();
  const navigate = useNavigate();
  const [stats, setStats] = useState(EMPTY);
  const [binders, setBinders] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    const grab = (path, set) =>
      fetch(path, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => data && set(data))
        .catch(() => {});
    grab("/api/stats", setStats);
    grab("/api/binders", setBinders);
    return () => controller.abort();
  }, []);

  const name = user?.display_name || user?.username || "trainer";
  const totals = stats.totals ?? {};

  const statsTile = (
    <div className="home-stats">
      <span className="home-stats__label">Collection</span>
      <div className="home-stats__row">
        <div className="home-stats__item">
          <span className="home-stats__value">{totals.cards ?? "–"}</span>
          <span className="home-stats__note">cards</span>
        </div>
        <div className="home-stats__item">
          <span className="home-stats__value">
            {totals.unique_cards ?? "–"}
          </span>
          <span className="home-stats__note">unique</span>
        </div>
        <div className="home-stats__item">
          <span className="home-stats__value">{totals.binders ?? "–"}</span>
          <span className="home-stats__note">binders</span>
        </div>
        <div className="home-stats__item">
          <span className="home-stats__value">{totals.wishlist ?? "–"}</span>
          <span className="home-stats__note">wanted</span>
        </div>
      </div>
    </div>
  );

  const slides = [
    {
      id: "sets",
      title: "Set progress",
      description:
        stats.sets.length > 0
          ? stats.sets
              .map((set) => `${set.name} ${set.owned}/${set.total}`)
              .join(" · ")
          : "Add some cards and this fills itself in!",
    },
    {
      id: "pokemon",
      title: "Most collected",
      description:
        stats.top.length > 0
          ? stats.top.map((one) => `${one.name} ×${one.copies}`).join(" · ")
          : "The Pokémon you own the most cards of!",
    },
    {
      id: "rarity",
      title: "By rarity",
      description:
        stats.rarity.length > 0
          ? stats.rarity.map((one) => `${one.rarity} ${one.owned}`).join(" · ")
          : "We know you got a ton of illustration rares >:]",
    },
  ];

  const carousel = (
    <div className="home-carousel">
      <Carousel
        items={slides}
        baseWidth="100%"
        aspectRatio={1.15}
        frame={false}
        effect="fade"
        indicator="dots"
        loop
        theme="dark"
      />
    </div>
  );

  const bindersTile = (
    <div className="home-binders">
      <span className="home-stats__label">Collection</span>
      {binders.length === 0 ? (
        <p className="home-empty">No binders yet... why don't you make one?</p>
      ) : (
        <ul className="home-binders__list">
          {binders.slice(0, 4).map((binder) => (
            <li key={binder.binder_id}>
              <Link to={`/binder/${binder.binder_id}`}>
                <span
                  className="home-binders__dot"
                  style={{ background: binder.colour ?? ACCENT }}
                  aria-hidden="true"
                />
                <span className="home-binders__name">
                  {binder.name.trim()}
                  {binder.kind === "wishlist" && (
                    <span className="binder-star" title="Wishlist">
                      {" ★"}
                    </span>
                  )}
                </span>
                <span className="home-binders__count">
                  {binder.total_cards}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const addedTile = (
    <div className="home-added">
      <span className="home-stats__label">Recently added</span>
      {stats.recent.length === 0 ? (
        <p className="home-empty">Nothing added yet!</p>
      ) : (
        <ul className="home-added__grid">
          {stats.recent.map((card) => (
            <li key={card.card_id}>
              <Link to={`/card/${card.card_id}`} title={card.name}>
                <img
                  src={cardImage(card.image_stem, "low.webp")}
                  alt={card.name}
                  loading="lazy"
                  decoding="async"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const typesTile = (
    <div className="home-types">
      <span className="home-stats__label">By type</span>
      <Bars
        rows={stats.types.map((one) => ({
          key: one.type,
          name: <TypeBadge type={one.type} size="sm" />,
          value: one.owned,
        }))}
        label="cards you own"
        tint={(row) => TYPES[row.key]?.colour ?? ACCENT}
      />
    </div>
  );

  const accountTile = (
    <div className="home-account">
      <span className="home-account__face">
        {user?.avatar ? (
          <img src={user.avatar} alt="" />
        ) : (
          <span aria-hidden="true">{name.slice(0, 1)}</span>
        )}
      </span>
      <span className="home-account__name">{name}</span>
      <SpecularButton
        size="sm"
        radius={14}
        tint={ACCENT}
        tintOpacity={0.06}
        textColor="#f5f5f5"
        lineColor="#c47ddd"
        baseColor="#5b4b6b"
        proximity={200}
        onClick={() => navigate("/account")}
      >
        Edit profile
      </SpecularButton>
    </div>
  );

  return (
    <main className="page">
      <header className="home-head">
        <p className="home-head__hello">Hey, {name}!</p>
        <h1 className="home-head__tagline">
          <StrokeText
            text="gotta cache 'em all!"
            strokeColor={ACCENT}
            fillColor="currentColor"
            fontSize={64}
            strokeWidth={1.2}
            letterSpacing={-2}
            drawDuration={1.3}
            fillDelay={0.2}
            trigger="mount"
          />
        </h1>
      </header>

      <MagicBento
        items={[
          { id: "binders", content: bindersTile, colSpan: 2, rowSpan: 2 },
          { id: "account", content: accountTile },
          { id: "totals", content: statsTile },
          { id: "added", content: addedTile, colSpan: 2, rowSpan: 3 },
          { id: "types", content: typesTile },
          { id: "progress", content: carousel, rowSpan: 2 },
        ]}
        columns={3}
        rowHeight={180}
        gap={14}
        radius={20}
        glowColor={ACCENT}
        theme="dark"
        enableStars={false}
        enableSpotlight
        enableBorderGlow
        spotlightRadius={420}
        clickEffect
      />
    </main>
  );
}
