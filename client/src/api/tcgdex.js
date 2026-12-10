const BASE = "https://api.tcgdex.net/v2/en";

export const EXCLUDED_SERIES = ["tcgp"];

async function request(path, signal) {
  const response = await fetch(`${BASE}${path}`, { signal });
  if (response.status === 404) throw new Error("Not found");
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
}

export function searchCards(name, signal) {
  return request(`/cards?name=${encodeURIComponent(name)}`, signal);
}

export async function getCard(id, signal) {
  const card = await request(`/cards/${encodeURIComponent(id)}`, signal);
  if (card.image) return card;

  const stem = await fetch(`/api/card/${encodeURIComponent(id)}`, { signal })
    .then((reply) => (reply.ok ? reply.json() : null))
    .then((row) => row?.image_stem ?? null)
    .catch(() => null);

  return stem ? { ...card, image: stem } : card;
}

export async function getSeriesList(signal) {
  const list = await request("/series", signal);
  return list.filter((entry) => !EXCLUDED_SERIES.includes(entry.id));
}

const SUBSET_SUFFIXES = ["tg", "gg", "cc", "sv", "-c"];

const ASSETS = "https://assets.tcgdex.net/en";
const scanBaseCache = new Map();

function assetExists(url) {
  return new Promise((resolve) => {
    const probe = new Image();
    probe.onload = () => resolve(true);
    probe.onerror = () => resolve(false);
    probe.src = url;
  });
}

function numberForms(localId) {
  if (!/^\d+$/.test(localId)) return [localId];
  return [
    ...new Set([
      localId,
      String(Number(localId)).padStart(3, "0"),
      String(Number(localId)),
    ]),
  ];
}

function formatLocalId(localId, pad) {
  if (!pad || !/^\d+$/.test(localId)) return localId;
  return String(Number(localId)).padStart(pad, "0");
}

function scanPlan(serieId, setId, parentId, samples) {
  if (!serieId || !setId || samples.length === 0) return Promise.resolve(null);
  if (!scanBaseCache.has(setId)) {
    const prefixed = /^[A-Za-z]/.test(samples[0]);
    const bases = [`${serieId}/${setId}`];
    if (setId.includes(".")) {
      bases.push(`${serieId}/${setId.replace(/\./g, "")}`);
    }
    if (parentId && prefixed) bases.unshift(`${serieId}/${parentId}`);

    scanBaseCache.set(
      setId,
      (async () => {
        for (const base of bases) {
          for (const sample of samples) {
            for (const form of numberForms(sample)) {
              const found = await assetExists(
                `${ASSETS}/${base}/${form}/low.webp`,
              );
              if (found) {
                return { base, pad: /^\d+$/.test(form) ? form.length : 0 };
              }
            }
          }
        }
        return null;
      })(),
    );
  }
  return scanBaseCache.get(setId);
}

async function withImages(cards, serieId, setId, parentId) {
  const missing = cards.filter((card) => !card.image && card.localId);
  if (missing.length === 0) return cards;

  const spread = [0, missing.length - 1, 0.5, 0.25, 0.75].map((at) =>
    at < 1 && at > 0 ? missing[Math.floor(missing.length * at)] : missing[at],
  );
  const samples = [
    ...new Set(spread.filter(Boolean).map((card) => card.localId)),
  ];

  const plan = await scanPlan(serieId, setId, parentId, samples);
  if (!plan) return cards;

  return cards.map((card) =>
    card.image || !card.localId
      ? card
      : {
          ...card,
          image: `${ASSETS}/${plan.base}/${formatLocalId(card.localId, plan.pad)}`,
        },
  );
}

export function parentSetId(setId, known) {
  for (const suffix of SUBSET_SUFFIXES) {
    if (setId.length > suffix.length && setId.endsWith(suffix)) {
      const parent = setId.slice(0, -suffix.length);
      if (known.has(parent)) return parent;
    }
  }
  return null;
}

let allSetsPromise = null;

function getAllSets() {
  if (!allSetsPromise) {
    allSetsPromise = request("/sets").catch(() => []);
  }
  return allSetsPromise;
}

let seriesLogosPromise = null;

export function getSeriesLogos() {
  if (!seriesLogosPromise) {
    seriesLogosPromise = request("/series")
      .then((list) => new Map(list.map((one) => [one.id, one.logo ?? null])))
      .catch(() => new Map());
  }
  return seriesLogosPromise;
}

export function getSubsetMap() {
  return getAllSets().then((sets) => {
    const known = new Set(sets.map((set) => set.id));
    const map = new Map();
    for (const set of sets) {
      const parent = parentSetId(set.id, known);
      if (!parent) continue;
      if (!map.has(parent)) map.set(parent, []);
      map.get(parent).push(set.id);
    }
    return map;
  });
}

function foldSubsets(sets) {
  const known = new Set(sets.map((set) => set.id));
  const children = new Map();
  const parents = [];

  for (const set of sets) {
    const parent = parentSetId(set.id, known);
    if (parent) {
      if (!children.has(parent)) children.set(parent, []);
      children.get(parent).push(set);
    } else {
      parents.push(set);
    }
  }

  return parents.map((set) => {
    const subsets = children.get(set.id) ?? [];
    if (subsets.length === 0) return set;
    const add = (key) =>
      (set.cardCount?.[key] ?? 0) +
      subsets.reduce((sum, one) => sum + (one.cardCount?.[key] ?? 0), 0);
    return {
      ...set,
      subsets,
      cardCount: {
        ...set.cardCount,
        official: add("official"),
        total: add("total"),
      },
    };
  });
}

export async function getSeries(id, signal) {
  const series = await request(`/series/${encodeURIComponent(id)}`, signal);
  return { ...series, sets: foldSubsets(series.sets ?? []) };
}

export async function getSet(id, signal) {
  const [raw, subsetMap, seriesLogos] = await Promise.all([
    request(`/sets/${encodeURIComponent(id)}`, signal),
    getSubsetMap(),
    getSeriesLogos(),
  ]);

  const set = raw.serie
    ? { ...raw, serie: { ...raw.serie, logo: seriesLogos.get(raw.serie.id) } }
    : raw;

  const serieId = set.serie?.id;
  const ownCards = await withImages(set.cards ?? [], serieId, id, null);

  const childIds = subsetMap.get(id) ?? [];
  if (childIds.length === 0) return { ...set, cards: ownCards };

  const children = await Promise.all(
    childIds.map((childId) =>
      request(`/sets/${encodeURIComponent(childId)}`, signal).catch(() => null),
    ),
  );

  const extra = children.filter(Boolean);
  if (extra.length === 0) return { ...set, cards: ownCards };

  const childCards = await Promise.all(
    extra.map((one) => withImages(one.cards ?? [], serieId, one.id, id)),
  );

  const add = (key) =>
    (set.cardCount?.[key] ?? 0) +
    extra.reduce((sum, one) => sum + (one.cardCount?.[key] ?? 0), 0);

  return {
    ...set,
    subsets: extra.map((one) => ({ id: one.id, name: one.name })),
    cardCount: {
      ...set.cardCount,
      official: add("official"),
      total: add("total"),
    },
    cards: [...ownCards, ...childCards.flat()],
  };
}

export function getDex(dexId, signal) {
  return request(`/dex-ids/${encodeURIComponent(dexId)}`, signal);
}

let excludedSetsPromise = null;

export function getExcludedSetIds() {
  if (!excludedSetsPromise) {
    excludedSetsPromise = Promise.all(
      EXCLUDED_SERIES.map((id) =>
        request(`/series/${id}`).then((series) =>
          (series.sets ?? []).map((set) => set.id),
        ),
      ),
    )
      .then((groups) => new Set(groups.flat()))
      .catch(() => new Set());
  }
  return excludedSetsPromise;
}

let setNamesPromise = null;

export function getSetNames() {
  if (!setNamesPromise) {
    setNamesPromise = request("/sets")
      .then((sets) => new Map(sets.map((set) => [set.id, set.name])))
      .catch(() => new Map());
  }
  return setNamesPromise;
}

export function setIdOf(card) {
  const index = card.id.lastIndexOf("-");
  return index === -1 ? card.id : card.id.slice(0, index);
}

export function eraIdOf(card) {
  if (!card.image) return null;
  const parts = card.image.split("/");
  return parts[parts.length - 3] ?? null;
}

export function seriePathOf(card) {
  if (!card.image) return null;
  const parts = card.image.split("/");
  return parts.slice(-3, -1).join("/");
}

export function cardImage(stem, quality = "high.png") {
  return stem ? `${stem}/${quality}` : null;
}

export function assetUrl(stem, extension = "webp") {
  if (!stem) return null;
  return `${stem.replace("/univ/", "/en/")}.${extension}`;
}

export function assetFallback(stem) {
  return (event) => {
    const image = event.currentTarget;
    if (image.dataset.fallback) return;
    image.dataset.fallback = "1";
    image.src = assetUrl(stem, "png");
  };
}

export function setLogoCandidates(set, serieId) {
  if (!set) return [];
  const stems = [];
  if (set.logo) stems.push(set.logo);
  const serie = set.serie?.id ?? serieId;
  const seriePath = serie ? `${serie}/${set.id}` : null;
  if (seriePath) stems.push(`https://assets.tcgdex.net/en/${seriePath}/logo`);
  if (set.symbol) stems.push(set.symbol);
  if (seriePath) stems.push(`https://assets.tcgdex.net/en/${seriePath}/symbol`);

  const urls = [];
  for (const stem of stems) {
    for (const extension of ["webp", "png"]) {
      const url = assetUrl(stem, extension);
      if (url && !urls.includes(url)) urls.push(url);
    }
  }
  return urls;
}

export function assetCandidates(stem) {
  if (!stem) return [];
  return [assetUrl(stem, "webp"), assetUrl(stem, "png")];
}

export function imageFallback(candidates) {
  return (event) => {
    const image = event.currentTarget;
    const step = Number(image.dataset.step ?? 1);
    if (step >= candidates.length) {
      image.style.display = "none";
      return;
    }
    const next = candidates[step];
    image.dataset.step = String(step + 1);
    image.classList.toggle("is-symbol", next.includes("/symbol."));
    image.src = next;
  };
}

export function setAssetUrl(seriePath, kind = "symbol") {
  return seriePath
    ? `https://assets.tcgdex.net/en/${seriePath}/${kind}.webp`
    : null;
}
