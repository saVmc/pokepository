import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Folder from "../components/reactbits/folder/Folder";
import SpecularButton from "../components/reactbits/specularbutton/SpecularButton";
import AddBinderDialog from "../components/other/AddBinderDialog";
import { cardImage } from "../api/tcgdex";
import "../components/other/other.css";

function BinderTile({ binder }) {
  const navigate = useNavigate();
  const to = `/binder/${binder.binder_id}`;

  const items = binder.preview.map((card) => ({
    image: cardImage(card.image_stem, "low.webp"),
    title: card.name,
    alt: card.name,
  }));

  return (
    <li className="binder-tile">
      <div className="binder-tile__folder" onClick={() => navigate(to)}>
        <Folder
          mode="book"
          openOn="hover"
          label={binder.name}
          color={binder.colour ?? "#a35ecf"}
          items={items}
          draggable={false}
          zoomOnClick={false}
          onItemClick={() => navigate(to)}
        />
      </div>

      <Link className="binder-tile__link" to={to}>
        <span className="binder-tile__name">
          {binder.name}
          {binder.kind === "wishlist" && (
            <span className="binder-star" title="Wishlist">
              {" ★"}
            </span>
          )}
        </span>
        <span className="binder-tile__count">
          {binder.total_cards} card{binder.total_cards === 1 ? "" : "s"}
        </span>
      </Link>
    </li>
  );
}

export default function Collection() {
  const [result, setResult] = useState({ status: "loading" });
  const [adding, setAdding] = useState(false);
  const [made, setMade] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/binders", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        return response.json();
      })
      .then((data) => setResult({ status: "done", data }))
      .catch((cause) => {
        if (cause.name === "AbortError") return;
        setResult({ status: "error", error: cause.message });
      });
    return () => controller.abort();
  }, [made]);

  const newBinderButton = (
    <SpecularButton
      size="sm"
      radius={14}
      tint="#a35ecf"
      tintOpacity={0.06}
      textColor="#f5f5f5"
      lineColor="#c47ddd"
      baseColor="#5b4b6b"
      proximity={200}
      onClick={() => setAdding(true)}
    >
      New binder
    </SpecularButton>
  );

  return (
    <main className="page">
      <div className="page__head">
        <h1 className="page__title">Collection</h1>
        {newBinderButton}
      </div>

      {result.status === "loading" && (
        <p className="page__lead">Loading your binders…</p>
      )}

      {result.status === "error" && (
        <p className="page__lead" role="alert">
          Could not load your binders :c : {result.error}
        </p>
      )}

      {result.status === "done" && result.data.length === 0 && (
        <p className="page__lead">No binders yet...?!?!? Make one!</p>
      )}

      {result.status === "done" && result.data.length > 0 && (
        <ul className="binder-grid">
          {result.data.map((binder) => (
            <BinderTile key={binder.binder_id} binder={binder} />
          ))}
        </ul>
      )}

      <AddBinderDialog
        key={adding ? "open" : "idle"}
        open={adding}
        onClose={() => setAdding(false)}
        onCreated={() => setMade((count) => count + 1)}
      />
    </main>
  );
}
