const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3");

const API = "https://api.tcgdex.net/v2/en";
const ASSETS = "https://assets.tcgdex.net/en";

const SUBSET_SUFFIXES = ["tg", "gg", "cc", "sv", "-c"];
const ROOT = path.join(__dirname, "..");
const DB_PATH = path.join(ROOT, "database", "data_source.db");
const SCHEMA_PATH = path.join(ROOT, "database", "schema.sql");

const EXCLUDED_SERIES = new Set(["tcgp"]);
const STAGES = [
  "Basic",
  "Stage1",
  "Stage2",
  "MEGA",
  "VMAX",
  "VSTAR",
  "LEVEL-UP",
  "RESTORED",
];
const HP_VALUES = Array.from({ length: 44 }, (_, i) => (i + 1) * 10);
const CONCURRENCY = 8;

const args = process.argv.slice(2);
const schemaOnly = args.includes("--schema-only");
const withDex = args.includes("--dex");

function log(message) {
  process.stdout.write(`${message}\n`);
}

async function getJson(url, attempt = 1) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (cause) {
    if (attempt >= 3) throw new Error(`${url} failed: ${cause.message}`);
    await new Promise((done) => setTimeout(done, 400 * attempt));
    return getJson(url, attempt + 1);
  }
}

async function mapLimit(items, limit, worker) {
  const results = [];
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, () =>
    (async () => {
      while (index < items.length) {
        const current = index;
        index += 1;
        results[current] = await worker(items[current], current);
      }
    })(),
  );
  await Promise.all(runners);
  return results;
}

function open() {
  return new sqlite3.Database(DB_PATH);
}

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function callback(error) {
      if (error) reject(error);
      else resolve(this);
    });
  });
}

function exec(db, sql) {
  return new Promise((resolve, reject) => {
    db.exec(sql, (error) => (error ? reject(error) : resolve()));
  });
}

function all(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => (error ? reject(error) : resolve(rows)));
  });
}

async function createSchema(db) {
  log("Applying schema…");
  await exec(db, fs.readFileSync(SCHEMA_PATH, "utf8"));
  log("  tables created");
}

async function seedSeries(db) {
  const series = await getJson(`${API}/series`);
  const kept = series.filter((entry) => !EXCLUDED_SERIES.has(entry.id));
  await run(db, "BEGIN");
  for (const entry of kept) {
    await run(
      db,
      "INSERT OR REPLACE INTO series (serie_id, name, logo) VALUES (?, ?, ?)",
      [entry.id, entry.name, entry.logo ?? null],
    );
  }
  await run(db, "COMMIT");
  log(`Series: ${kept.length}`);
  return kept.map((entry) => entry.id);
}

async function seedSetsAndCards(db, serieIds) {
  const keep = new Set(serieIds);
  const list = await getJson(`${API}/sets`);
  const details = await mapLimit(list, CONCURRENCY, (entry) =>
    getJson(`${API}/sets/${entry.id}`).catch(() => null),
  );

  const sets = details.filter((set) => set && keep.has(set.serie?.id));
  await run(db, "BEGIN");
  let cardCount = 0;
  for (const set of sets) {
    await run(
      db,
      `INSERT OR REPLACE INTO sets
         (set_id, serie_id, name, logo, symbol, release_date,
          card_count_official, card_count_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        set.id,
        set.serie.id,
        set.name,
        set.logo ?? null,
        set.symbol ?? null,
        set.releaseDate ?? null,
        set.cardCount?.official ?? null,
        set.cardCount?.total ?? null,
      ],
    );
    for (const card of set.cards ?? []) {
      await run(
        db,
        `INSERT OR REPLACE INTO cards
           (card_id, set_id, name, local_id, image_stem)
         VALUES (?, ?, ?, ?, ?)`,
        [card.id, set.id, card.name, card.localId ?? null, card.image ?? null],
      );
      cardCount += 1;
    }
  }
  await run(db, "COMMIT");
  log(`Sets: ${sets.length}  Cards: ${cardCount}`);
}

function parentSetId(setId, known) {
  for (const suffix of SUBSET_SUFFIXES) {
    if (setId.length > suffix.length && setId.endsWith(suffix)) {
      const parent = setId.slice(0, -suffix.length);
      if (known.has(parent)) return parent;
    }
  }
  return null;
}

async function assetExists(url) {
  try {
    const response = await fetch(url, { method: "HEAD" });
    return response.ok;
  } catch {
    return false;
  }
}

async function recoverImages(db) {
  const gaps = await all(
    db,
    `SELECT c.card_id, c.set_id, c.local_id, s.serie_id
       FROM cards c
       JOIN sets s ON s.set_id = c.set_id
      WHERE c.image_stem IS NULL AND c.local_id IS NOT NULL`,
  );
  if (!gaps.length) return;

  const siblings = new Map(
    (
      await all(
        db,
        `SELECT set_id, MIN(rtrim(image_stem, replace(image_stem, '/', ''))) AS base
           FROM cards WHERE image_stem IS NOT NULL GROUP BY set_id`,
      )
    ).map((row) => [row.set_id, row.base]),
  );

  const known = new Set(
    (await all(db, "SELECT set_id FROM sets")).map((row) => row.set_id),
  );

  const owned = new Map();
  for (const row of await all(db, "SELECT set_id, local_id FROM cards")) {
    if (!owned.has(row.set_id)) owned.set(row.set_id, new Set());
    owned.get(row.set_id).add(row.local_id);
  }

  function basesFor(card) {
    const bases = [];
    const sibling = siblings.get(card.set_id);
    if (sibling) bases.push(sibling);
    bases.push(`${ASSETS}/${card.serie_id}/${card.set_id}/`);
    if (card.set_id.includes(".")) {
      bases.push(`${ASSETS}/${card.serie_id}/${card.set_id.replace(/\./g, "")}/`);
    }
    const parent = parentSetId(card.set_id, known);
    if (parent && !(owned.get(parent) ?? new Set()).has(card.local_id)) {
      bases.push(`${ASSETS}/${card.serie_id}/${parent}/`);
      const parentBase = siblings.get(parent);
      if (parentBase) bases.push(parentBase);
    }
    return [...new Set(bases)];
  }

  function numbersFor(card) {
    if (!/^\d+$/.test(card.local_id)) return [card.local_id];
    return [
      ...new Set([
        card.local_id,
        String(Number(card.local_id)).padStart(3, "0"),
        String(Number(card.local_id)),
      ]),
    ];
  }

  const winners = new Map();
  const found = await mapLimit(gaps, CONCURRENCY, async (card) => {
    const winner = winners.get(card.set_id);
    const bases = basesFor(card);
    const ordered = winner
      ? [winner, ...bases.filter((base) => base !== winner)]
      : bases;

    for (const base of ordered) {
      for (const number of numbersFor(card)) {
        const stem = `${base}${number}`;
        if (await assetExists(`${stem}/low.webp`)) {
          winners.set(card.set_id, base);
          return [card, stem];
        }
      }
    }
    return [card, null];
  });

  await run(db, "BEGIN");
  let filled = 0;
  for (const [card, stem] of found) {
    if (!stem) continue;
    await run(db, "UPDATE cards SET image_stem = ? WHERE card_id = ?", [
      stem,
      card.card_id,
    ]);
    filled += 1;
  }
  await run(db, "COMMIT");
  log(
    `image_stem: recovered ${filled} of ${gaps.length} gaps, ${gaps.length - filled} have no scan on TCGdex`,
  );
}

async function sweepColumn(db, column, values, parameter, cast) {
  const ordered = [...values].sort(
    (a, b) => String(b).length - String(a).length,
  );

  const batches = await mapLimit(ordered, CONCURRENCY, async (value) => {
    const query = `${parameter}=${encodeURIComponent(value)}`;
    const rows = await getJson(`${API}/cards?${query}`).catch(() => []);
    return [value, Array.isArray(rows) ? rows : []];
  });

  await run(db, "BEGIN");
  let updated = 0;
  for (const [value, rows] of batches) {
    const stored = cast ? cast(value) : value;
    for (const row of rows) {
      const result = await run(
        db,
        `UPDATE cards SET ${column} = ?
          WHERE card_id = ? AND ${column} IS NULL`,
        [stored, row.id],
      );
      updated += result.changes;
    }
  }
  await run(db, "COMMIT");
  log(`${column}: ${updated} rows set from ${ordered.length} requests`);
}

async function sweepTypes(db) {
  const types = await getJson(`${API}/types`);
  const batches = await mapLimit(types, CONCURRENCY, async (type) => {
    const rows = await getJson(
      `${API}/cards?types=${encodeURIComponent(type)}`,
    ).catch(() => []);
    return [type, Array.isArray(rows) ? rows : []];
  });

  await run(db, "BEGIN");
  let inserted = 0;
  for (const [type, rows] of batches) {
    for (const row of rows) {
      const result = await run(
        db,
        `INSERT OR IGNORE INTO card_types (card_id, type)
         SELECT ?, ? WHERE EXISTS (SELECT 1 FROM cards WHERE card_id = ?)`,
        [row.id, type, row.id],
      );
      inserted += result.changes;
    }
  }
  await run(db, "COMMIT");
  log(`card_types: ${inserted} rows from ${types.length} requests`);
}

async function sweepDex(db) {
  const ids = Array.from({ length: 1025 }, (_, i) => i + 1);
  const batches = await mapLimit(ids, CONCURRENCY, async (dexId) => {
    const rows = await getJson(`${API}/cards?dexId=${dexId}`).catch(() => []);
    return [dexId, Array.isArray(rows) ? rows : []];
  });

  await run(db, "BEGIN");
  let inserted = 0;
  for (const [dexId, rows] of batches) {
    for (const row of rows) {
      const result = await run(
        db,
        `INSERT OR IGNORE INTO card_dex (card_id, dex_id)
         SELECT ?, ? WHERE EXISTS (SELECT 1 FROM cards WHERE card_id = ?)`,
        [row.id, dexId, row.id],
      );
      inserted += result.changes;
    }
  }
  await run(db, "COMMIT");
  log(`card_dex: ${inserted} rows from ${ids.length} requests`);
}

async function summarise(db) {
  const tables = [
    "series",
    "sets",
    "cards",
    "card_types",
    "card_dex",
    "users",
    "binders",
    "binder_cards",
  ];
  log("\nRow counts");
  for (const table of tables) {
    const [row] = await all(db, `SELECT COUNT(*) AS n FROM ${table}`);
    log(`  ${table.padEnd(14)} ${row.n}`);
  }
}

async function main() {
  const started = Date.now();
  const db = open();
  await run(db, "PRAGMA foreign_keys = ON");

  await createSchema(db);
  if (!schemaOnly) {
    const serieIds = await seedSeries(db);
    await seedSetsAndCards(db, serieIds);
    await recoverImages(db);
    await sweepColumn(db, "rarity", await getJson(`${API}/rarities`), "rarity");
    await sweepColumn(db, "stage", STAGES, "stage");
    await sweepColumn(db, "hp", HP_VALUES, "hp", Number);
    await sweepTypes(db);
    if (withDex) await sweepDex(db);
  }

  await summarise(db);
  db.close();
  log(`\nDone in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

main().catch((cause) => {
  process.stderr.write(`Seed failed: ${cause.message}\n`);
  process.exit(1);
});
