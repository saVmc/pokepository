import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Breadcrumb from "../components/other/Breadcrumb";
import CardArtGrid from "../components/other/CardArtGrid";
import CardPanel from "../components/other/CardPanel";

export default function Binder() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [openId, setOpenId] = useState(null);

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
  }, [id]);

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
          </div>

          <CardArtGrid cards={cards} onSelect={setOpenId} />

          <CardPanel
            card={held.find((card) => card.card_id === openId) ?? null}
            kind={binder.kind}
            onClose={() => setOpenId(null)}
          />
        </>
      )}
    </main>
  );
}
