import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import MagicBento from "../components/reactbits/magicbento/MagicBento";
import StrokeText from "../components/reactbits/stroketext/StrokeText";
import SpecularButton from "../components/reactbits/specularbutton/SpecularButton";
import Folder from "../components/reactbits/folder/Folder";
import AddBinderDialog from "../components/other/AddBinderDialog";
import { TypeBadge } from "../components/other/CardSymbols";
import { TYPES } from "../components/other/cardTypes";
import { cardImage, assetUrl, assetCandidates, imageFallback } from "../api/tcgdex";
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

function share(values) {
  const total = values.reduce((sum, one) => sum + one, 0);
  if (total === 0) return values.map(() => 0);
  const exact = values.map((one) => (one / total) * 100);
  const whole = exact.map(Math.floor);
  const spare = 100 - whole.reduce((sum, one) => sum + one, 0);
  [...exact.keys()]
    .sort((a, b) => exact[b] - whole[b] - (exact[a] - whole[a]))
    .slice(0, spare)
    .forEach((index) => (whole[index] += 1));
  return whole;
}

function Bars({ rows, label, tint }) {
  if (rows.length === 0) return <p className="home-empty">Nothing here yet!</p>;
  const cut = share(rows.map((row) => row.value));
  return (
    <ul className="home-bars">
      {rows.map((row, index) => (
        <li key={row.key}>
          <span className="home-bars__name">{row.name}</span>
          <span className="home-bars__track">
            <span
              className="home-bars__fill"
              style={{
                width: `${cut[index]}%`,
                background: tint?.(row) ?? ACCENT,
              }}
            />
          </span>
          <span className="home-bars__value">{cut[index]}%</span>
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
  const [adding, setAdding] = useState(false);
  const [made, setMade] = useState(0);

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
  }, [made]);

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

  const progressTile = (
    <div className="home-progress">
      <span className="home-stats__label">Set progress</span>

      {stats.sets.length === 0 ? (
        <p className="home-empty">Add some cards and this fills itself in!</p>
      ) : (
        <ul className="home-progress__sets">
          {stats.sets.slice(0, 4).map((set) => (
            <li key={set.name}>
              <span className="home-progress__set">{set.name}</span>
              <span className="home-progress__track">
                <span
                  className="home-progress__fill"
                  style={{ width: `${Math.round((set.owned / set.total) * 100)}%` }}
                />
              </span>
              <span className="home-progress__count">
                {set.owned}/{set.total}
              </span>
            </li>
          ))}
        </ul>
      )}

      {stats.top.length > 0 && (
        <>
          <span className="home-stats__label home-progress__second">
            Most collected
          </span>
          <ol className="home-progress__top">
            {stats.top.slice(0, 3).map((one, at) => (
              <li key={one.name}>
                <span className="home-progress__rank">{at + 1}</span>
                <span className="home-progress__who">{one.name}</span>
                <span className="home-progress__copies">×{one.copies}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );

  const bindersTile = (
    <div className="home-binders">
      <div className="home-tile__head">
        <span className="home-stats__label">Recent binders</span>
        <Link className="home-tile__all" to="/collection">
          View all
        </Link>
      </div>

      <ul className="home-binders__row">
        <li>
          <button
            type="button"
            className="home-binders__new"
            onClick={() => setAdding(true)}
          >
            <span className="home-binders__plus" aria-hidden="true">
              +
            </span>
            <span>New binder</span>
          </button>
        </li>

        {binders.slice(0, 3).map((binder) => (
          <li key={binder.binder_id}>
            <div
              className="home-binders__folder"
              onClick={() => navigate(`/binder/${binder.binder_id}`)}
            >
              <Folder
                mode="book"
                openOn="hover"
                label={binder.name.trim()}
                color={binder.colour ?? ACCENT}
                size={0.6}
                items={binder.preview.map((card) => ({
                  image: cardImage(card.image_stem, "low.webp"),
                  title: card.name,
                  alt: card.name,
                }))}
                draggable={false}
                zoomOnClick={false}
                onItemClick={() => navigate(`/binder/${binder.binder_id}`)}
              />
            </div>
            <Link
              className="home-binders__label"
              to={`/binder/${binder.binder_id}`}
            >
              <span className="home-binders__name">
                {binder.name.trim()}
                {binder.kind === "wishlist" && (
                  <span className="binder-star" title="Wishlist">
                    {" ★"}
                  </span>
                )}
              </span>
              <span className="home-binders__count">
                {binder.total_cards} card{binder.total_cards === 1 ? "" : "s"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  const addedTile = (
    <div className="home-added">
      <div className="home-tile__head">
        <span className="home-stats__label">Recently added</span>
        <Link className="home-tile__all" to="/collection">
          View all
        </Link>
      </div>

      {stats.recent.length === 0 ? (
        <p className="home-empty">Nothing added yet!</p>
      ) : (
        <ul className="home-added__grid">
          {stats.recent.slice(0, 3).map((card) => (
            <li key={card.card_id}>
              <Link
                to={
                  card.binder_id
                    ? `/binder/${card.binder_id}?card=${encodeURIComponent(card.card_id)}`
                    : `/card/${card.card_id}`
                }
              >
                <img
                  className="home-added__art"
                  src={cardImage(card.image_stem, "low.webp")}
                  alt={card.name}
                  loading="lazy"
                  decoding="async"
                />
                <span className="home-added__foot">
                  <span className="home-added__name">{card.name}</span>
                  {card.set_logo ? (
                    <img
                      className="home-added__set"
                      src={assetUrl(card.set_logo)}
                      alt={card.set_name}
                      title={card.set_name}
                      loading="lazy"
                      decoding="async"
                      onError={imageFallback(assetCandidates(card.set_logo))}
                    />
                  ) : (
                    <span className="home-added__set-name">
                      {card.set_name}
                    </span>
                  )}
                </span>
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
          { id: "added", content: addedTile, colSpan: 2, rowSpan: 2 },
          { id: "types", content: typesTile },
          { id: "progress", content: progressTile, rowSpan: 2 },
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

      <AddBinderDialog
        key={adding ? "open" : "idle"}
        open={adding}
        onClose={() => setAdding(false)}
        onCreated={() => setMade((count) => count + 1)}
      />
    </main>
  );
}
