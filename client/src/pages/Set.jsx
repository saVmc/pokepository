import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Breadcrumb from "../components/other/Breadcrumb";

import CardArtGrid from "../components/other/CardArtGrid";
import {
  getSet,
  assetUrl,
  assetFallback,
  setLogoCandidates,
  imageFallback,
  assetCandidates,
} from "../api/tcgdex";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(iso) {
  if (!iso) return null;
  const [year, month, day] = iso.split("-");
  const name = MONTHS[Number(month) - 1];
  if (!year || !name || !day) return iso;
  return `${Number(day)} ${name} ${year}`;
}

export default function Set() {
  const { id } = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getSet(id, controller.signal)
      .then((data) => setResult({ id, status: "done", data }))
      .catch((cause) => {
        if (cause.name === "AbortError") return;
        setResult({ id, status: "error", error: cause.message });
      });
    return () => controller.abort();
  }, [id]);

  const current = result?.id === id ? result : { status: "loading" };
  const set = current.data;

  return (
    <main className="page">
      <Breadcrumb
        items={[
          { label: "Browse", to: "/browse" },
          set?.serie?.id
            ? {
                label: `${set.serie.name} era`,
                to: `/series/${set.serie.id}`,
              }
            : null,
          {
            label: set?.name ?? id,
            image: set?.logo ? assetUrl(set.logo) : null,
            onImageError: set?.logo ? assetFallback(set.logo) : undefined,
          },
        ]}
      />

      {current.status === "loading" && (
        <p className="page__lead">Loading {id}…</p>
      )}

      {current.status === "error" && (
        <p className="page__lead" role="alert">
          Could not load {id}: {current.error}
        </p>
      )}

      {current.status === "done" && (
        <>
          <div className="set-header">
            {(() => {
              const candidates = setLogoCandidates(set);
              return candidates.length > 0 ? (
                <img
                  className="set-header__logo"
                  src={candidates[0]}
                  onError={imageFallback(candidates)}
                  alt={set.name}
                />
              ) : null;
            })()}
            <div>
              <h1 className="card-stats__name">{set.name}</h1>

              <dl className="set-meta">
                <div className="set-meta__cell">
                  <dt className="set-meta__label">Era</dt>
                  <dd className="set-meta__value">
                    {set.serie?.logo && (
                      <img
                        className="set-meta__era"
                        src={assetCandidates(set.serie.logo)[0]}
                        onError={imageFallback(assetCandidates(set.serie.logo))}
                        alt=""
                      />
                    )}
                    <span>{set.serie?.name ?? "Unknown"}</span>
                  </dd>
                </div>

                <div className="set-meta__cell">
                  <dt className="set-meta__label">Released</dt>
                  <dd className="set-meta__value">
                    <svg
                      className="set-meta__icon"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <rect x="2" y="3.2" width="12" height="11" rx="2" />
                      <path d="M2 6.6h12M5.4 1.8v2.6M10.6 1.8v2.6" />
                    </svg>
                    <span>{formatDate(set.releaseDate) ?? "Unknown"}</span>
                  </dd>
                </div>

                <div className="set-meta__cell">
                  <dt className="set-meta__label">Cards</dt>
                  <dd className="set-meta__value">
                    {set.symbol && (
                      <img
                        className="set-meta__symbol"
                        src={assetCandidates(set.symbol)[0]}
                        onError={imageFallback(assetCandidates(set.symbol))}
                        alt=""
                      />
                    )}
                    <span>{set.cardCount?.total ?? "?"}</span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <CardArtGrid cards={set.cards ?? []} />
        </>
      )}
    </main>
  );
}
