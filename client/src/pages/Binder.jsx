import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";

import Breadcrumb from "../components/other/Breadcrumb";
import CardArtGrid from "../components/other/CardArtGrid";
import CardPanel from "../components/other/CardPanel";
import AddCardDialog from "../components/other/AddCardDialog";
import SpecularButton from "../components/reactbits/specularbutton/SpecularButton";

export default function Binder() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [openId, setOpenId] = useState(undefined);
  const [params] = useSearchParams();
  const shownId = openId === undefined ? params.get("card") : openId;
  const [removing, setRemoving] = useState(false);
  const [asking, setAsking] = useState(null);
  const [changed, setChanged] = useState(0);
  const [adding, setAdding] = useState(false);

  const removeCard = (cardId) => {
    fetch("/api/binder-cards", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ binder_id: Number(id), card_id: cardId }),
    })
      .then((reply) => {
        if (!reply.ok) throw new Error(`Request failed (${reply.status})`);
        setAsking(null);
        setOpenId(null);
        setChanged((count) => count + 1);
      })
      .catch(() => setAsking(null));
  };

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/binder/${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (response.status === 404) throw new Error("Binder not found");
        if (!response.ok)
          throw new Error(`Request failed (${response.status})`);
        return response.json();
      })
      .then((data) => setResult({ id, status: "done", data }))
      .catch((cause) => {
        if (cause.name === "AbortError") return;
        setResult({ id, status: "error", error: cause.message });
      });
    return () => controller.abort();
  }, [id, changed]);

  const current = result?.id === id ? result : { status: "loading" };
  const binder = current.data;

  const held = binder?.cards ?? [];
  const owned = held.reduce((sum, card) => sum + card.quantity, 0);

  const cards = held.map((card) => ({
    id: card.card_id,
    name: card.name,
    image: card.image_stem,
    count: card.quantity,
  }));

  return (
    <main className="page">
      <Breadcrumb
        items={[
          { label: "Collection", to: "/collection" },
          { label: binder?.name ?? "Binder" },
        ]}
      />

      {current.status === "loading" && <p className="page__lead">Loading…</p>}

      {current.status === "error" && (
        <p className="page__lead" role="alert">
          {current.error}
        </p>
      )}

      {current.status === "done" && (
        <>
          <div className="binder-header">
            <span
              className="binder-header__spine"
              style={{ background: binder.colour ?? "#a35ecf" }}
              aria-hidden="true"
            />
            <div>
              <h1 className="card-stats__name">
                {binder.name}
                {binder.kind === "wishlist" && (
                  <span className="binder-star" title="Wishlist">
                    {" ★"}
                  </span>
                )}
              </h1>
              <p className="binder-header__count">
                {owned} card{owned === 1 ? "" : "s"}
              </p>
            </div>

            <div className="binder-header__buttons">
              <SpecularButton
                size="sm"
                radius={14}
                tint="#48d54a"
                tintOpacity={0.06}
                textColor="#f5f5f5"
                lineColor="#62d73f"
                baseColor="#546b4b"
                onClick={() => setAdding(true)}
              >
                Add cards
              </SpecularButton>

              <SpecularButton
                size="sm"
                radius={14}
                tint="#d54a4a"
                tintOpacity={0.06}
                textColor="#f5f5f5"
                lineColor="#d54a4a"
                baseColor="#6b4b4b"
                proximity={200}
                onClick={() => {
                  setRemoving((on) => !on);
                  setAsking(null);
                }}
              >
                {removing ? "Done" : "Remove cards"}
              </SpecularButton>
            </div>
          </div>

          <CardArtGrid
            cards={cards}
            onSelect={removing ? undefined : setOpenId}
            removing={removing}
            asking={asking}
            onAsk={setAsking}
            onRemove={removeCard}
          />

          <CardPanel
            card={held.find((card) => card.card_id === shownId) ?? null}
            kind={binder.kind}
            onClose={() => setOpenId(null)}
          />

          <AddCardDialog
            key={adding ? "quick" : "idle"}
            mode={adding ? "quick" : null}
            onClose={() => {
              setAdding(false);
              setChanged((count) => count + 1);
            }}
          />
        </>
      )}
    </main>
  );
}
