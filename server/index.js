const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const express = require("express");

const DB_PATH = path.join(__dirname, "..", "database", "data_source.db");
const db = new sqlite3.Database(DB_PATH);

const CLIENT_DIST = path.join(__dirname, "..", "client", "dist");

const app = express();
app.use(express.json());
app.use(express.static(CLIENT_DIST));

const SORT_COLUMNS = {
  name: "c.name",
  hp: "c.hp",
  rarity: "c.rarity",
  number: "CAST(c.local_id AS INTEGER)",
  release: "s.release_date",
};
const SORT_ORDERS = { asc: "ASC", desc: "DESC" };
const PAGE_SIZE = 60;

function asList(value) {
  if (value === undefined || value === null || value === "") return [];
  return Array.isArray(value) ? value : [value];
}

function placeholders(count) {
  return new Array(count).fill("?").join(", ");
}

function buildFilters(query) {
  const clauses = [];
  const params = [];

  const term = (query.q ?? "").trim();
  if (term) {
    clauses.push("c.name LIKE ?");
    params.push(`%${term}%`);
  }

  const types = asList(query.type);
  if (types.length) {
    clauses.push(
      `EXISTS (SELECT 1 FROM card_types ct
                WHERE ct.card_id = c.card_id
                  AND ct.type IN (${placeholders(types.length)}))`,
    );
    params.push(...types);
  }

  const rarities = asList(query.rarity);
  if (rarities.length) {
    clauses.push(`c.rarity IN (${placeholders(rarities.length)})`);
    params.push(...rarities);
  }

  const sets = asList(query.set);
  if (sets.length) {
    clauses.push(`c.set_id IN (${placeholders(sets.length)})`);
    params.push(...sets);
  }

  const eras = asList(query.era);
  if (eras.length) {
    clauses.push(`s.serie_id IN (${placeholders(eras.length)})`);
    params.push(...eras);
  }

  const stages = asList(query.stage);
  if (stages.length) {
    clauses.push(`c.stage IN (${placeholders(stages.length)})`);
    params.push(...stages);
  }

  if (query.minHp) {
    clauses.push("c.hp >= ?");
    params.push(Number(query.minHp));
  }

  if (query.hasImage === "1") {
    clauses.push("c.image_stem IS NOT NULL");
  }

  const where = clauses.length ? `WHERE ${clauses.join("\n  AND ")}` : "";
  return { where, params };
}

app.get("/api/search", (request, response) => {
  const { where, params } = buildFilters(request.query);

  const sortKey = String(request.query.sort ?? "name").toLowerCase();
  const orderKey = String(request.query.order ?? "asc").toLowerCase();
  const column = SORT_COLUMNS[sortKey] ?? SORT_COLUMNS.name;
  const direction = SORT_ORDERS[orderKey] ?? "ASC";

  const page = Math.max(1, Number(request.query.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM cards c
    JOIN sets s ON c.set_id = s.set_id
    ${where}`;

  const rowsSql = `
    SELECT c.card_id, c.name, c.local_id, c.rarity, c.hp, c.stage,
           c.image_stem, s.set_id, s.name AS set_name, s.symbol AS set_symbol,
           se.serie_id, se.name AS era,
           (SELECT GROUP_CONCAT(ct.type)
              FROM card_types ct
             WHERE ct.card_id = c.card_id) AS types
    FROM cards c
    JOIN sets   s  ON c.set_id   = s.set_id
    JOIN series se ON s.serie_id = se.serie_id
    ${where}
    ORDER BY ${column} ${direction} NULLS LAST, c.card_id ASC
    LIMIT ? OFFSET ?`;

  db.get(countSql, params, (countError, countRow) => {
    if (countError) {
      response.status(500).json({ error: countError.message });
      return;
    }
    db.all(rowsSql, [...params, PAGE_SIZE, offset], (rowsError, rows) => {
      if (rowsError) {
        response.status(500).json({ error: rowsError.message });
        return;
      }
      response.json({
        total: countRow.total,
        page,
        pageSize: PAGE_SIZE,
        pages: Math.ceil(countRow.total / PAGE_SIZE),
        results: rows.map((row) => ({
          ...row,
          types: row.types ? row.types.split(",") : [],
        })),
      });
    });
  });
});

app.get("/api/facets", (request, response) => {
  const { where, params } = buildFilters(request.query);

  const facetSql = (expression, join = "") => `
    SELECT ${expression} AS value, COUNT(DISTINCT c.card_id) AS count
    FROM cards c
    JOIN sets s ON c.set_id = s.set_id
    JOIN series se ON s.serie_id = se.serie_id
    ${join}
    ${where}
    GROUP BY value
    HAVING value IS NOT NULL
    ORDER BY count DESC`;

  const queries = {
    types: facetSql(
      "ct.type",
      "JOIN card_types ct ON ct.card_id = c.card_id",
    ),
    rarities: facetSql("c.rarity"),
    eras: facetSql("se.name"),
    stages: facetSql("c.stage"),
  };

  const output = {};
  const names = Object.keys(queries);
  let pending = names.length;
  let failed = false;

  names.forEach((name) => {
    db.all(queries[name], params, (error, rows) => {
      if (failed) return;
      if (error) {
        failed = true;
        response.status(500).json({ error: error.message });
        return;
      }
      output[name] = rows;
      pending -= 1;
      if (pending === 0) response.json(output);
    });
  });
});

app.get("/api/sets", (request, response) => {
  db.all(
    `SELECT s.set_id, s.name, s.logo, s.symbol, s.release_date,
            s.card_count_official, se.serie_id, se.name AS era
       FROM sets s
       JOIN series se ON s.serie_id = se.serie_id
      ORDER BY s.release_date DESC`,
    (error, rows) => {
      if (error) response.status(500).json({ error: error.message });
      else response.json(rows);
    },
  );
});

app.get("/api/card/:id", (request, response) => {
  db.get(
    `SELECT c.*, s.name AS set_name, s.logo AS set_logo,
            se.serie_id, se.name AS era,
            (SELECT GROUP_CONCAT(ct.type) FROM card_types ct
              WHERE ct.card_id = c.card_id) AS types
       FROM cards c
       JOIN sets   s  ON c.set_id   = s.set_id
       JOIN series se ON s.serie_id = se.serie_id
      WHERE c.card_id = ?`,
    [request.params.id],
    (error, row) => {
      if (error) response.status(500).json({ error: error.message });
      else if (!row) response.status(404).json({ error: "Card not found" });
      else response.json({ ...row, types: row.types ? row.types.split(",") : [] });
    },
  );
});

const BINDER_KINDS = ["collection", "wishlist"];

app.get("/api/binders", (request, response) => {
  const kind = request.query.kind;
  if (kind !== undefined && !BINDER_KINDS.includes(kind)) {
    response.status(400).json({ error: "Bad binder kind" });
    return;
  }

  const filter = kind ? "WHERE b.kind = ?" : "";
  const params = kind ? [kind] : [];

  const listSql = `
    SELECT b.binder_id, b.name, b.colour, b.symbol, b.kind,
           COUNT(DISTINCT bc.card_id) AS distinct_cards,
           COALESCE(SUM(bc.quantity), 0) AS total_cards
      FROM binders b
      LEFT JOIN binder_cards bc ON bc.binder_id = b.binder_id
     ${filter}
     GROUP BY b.binder_id
     ORDER BY b.created_at`;

  const previewSql = `
    SELECT binder_id, card_id, name, image_stem
      FROM (
        SELECT bc.binder_id, c.card_id, c.name, c.image_stem,
               ROW_NUMBER() OVER (PARTITION BY bc.binder_id
                                  ORDER BY MAX(bc.added_at) DESC, c.card_id) AS seat
          FROM binder_cards bc
          JOIN cards c ON c.card_id = bc.card_id
         WHERE c.image_stem IS NOT NULL
         GROUP BY bc.binder_id, c.card_id
      )
     WHERE seat <= 3`;

  db.all(listSql, params, (listError, binders) => {
    if (listError) {
      response.status(500).json({ error: listError.message });
      return;
    }
    db.all(previewSql, (previewError, rows) => {
      if (previewError) {
        response.status(500).json({ error: previewError.message });
        return;
      }
      const preview = new Map();
      for (const row of rows) {
        if (!preview.has(row.binder_id)) preview.set(row.binder_id, []);
        preview.get(row.binder_id).push({
          card_id: row.card_id,
          name: row.name,
          image_stem: row.image_stem,
        });
      }
      response.json(
        binders.map((binder) => ({
          ...binder,
          preview: preview.get(binder.binder_id) ?? [],
        })),
      );
    });
  });
});

app.get("/api/binder/:id", (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) {
    response.status(400).json({ error: "Bad binder id" });
    return;
  }

  db.get(
    "SELECT binder_id, name, colour, symbol, kind FROM binders WHERE binder_id = ?",
    [id],
    (binderError, binder) => {
      if (binderError) {
        response.status(500).json({ error: binderError.message });
        return;
      }
      if (!binder) {
        response.status(404).json({ error: "Binder not found" });
        return;
      }
      db.all(
        `SELECT c.card_id, c.name, c.local_id, c.rarity, c.image_stem,
                c.hp, c.stage, c.illustrator, c.category,
                bc.quantity, bc.condition, bc.added_at,
                s.set_id, s.name AS set_name, s.symbol AS set_symbol,
                se.serie_id, se.name AS era, se.logo AS era_logo,
                (SELECT GROUP_CONCAT(ct.type)
                   FROM card_types ct
                  WHERE ct.card_id = c.card_id) AS types
           FROM binder_cards bc
           JOIN cards c  ON c.card_id  = bc.card_id
           JOIN sets  s  ON s.set_id   = c.set_id
           JOIN series se ON se.serie_id = s.serie_id
          WHERE bc.binder_id = ?
          ORDER BY bc.added_at DESC, c.name, bc.condition`,
        [id],
        (cardsError, cards) => {
          if (cardsError) {
            response.status(500).json({ error: cardsError.message });
            return;
          }
          const byCard = new Map();
          for (const row of cards) {
            const { condition, quantity, ...rest } = row;
            let card = byCard.get(row.card_id);
            if (!card) {
              card = {
                ...rest,
                types: row.types ? row.types.split(",") : [],
                quantity: 0,
                copies: [],
              };
              byCard.set(row.card_id, card);
            }
            card.quantity += quantity;
            card.copies.push({ condition, quantity, added_at: row.added_at });
            if (row.added_at > card.added_at) card.added_at = row.added_at;
          }

          response.json({ ...binder, cards: [...byCard.values()] });
        },
      );
    },
  );
});

app.post("/api/binder-cards", (request, response) => {
  const binderId = Number(request.body?.binder_id);
  const cardId = String(request.body?.card_id ?? "").trim();
  const raw = request.body?.condition;
  const condition = raw ? String(raw).trim() : "";

  if (!Number.isInteger(binderId) || !cardId) {
    response.status(400).json({ error: "binder_id and card_id are required" });
    return;
  }

  const sql = `
    INSERT INTO binder_cards (binder_id, card_id, condition)
    SELECT ?, ?, ?
     WHERE EXISTS (SELECT 1 FROM binders WHERE binder_id = ?)
       AND EXISTS (SELECT 1 FROM cards   WHERE card_id   = ?)
        ON CONFLICT (binder_id, card_id, condition)
        DO UPDATE SET quantity = binder_cards.quantity + 1`;

  db.run(sql, [binderId, cardId, condition, binderId, cardId], function (error) {
    if (error) {
      response.status(500).json({ error: error.message });
      return;
    }
    if (this.changes === 0) {
      response.status(404).json({ error: "No such binder or card" });
      return;
    }
    db.get(
      `SELECT quantity FROM binder_cards
        WHERE binder_id = ? AND card_id = ? AND condition = ?`,
      [binderId, cardId, condition],
      (readError, row) => {
        if (readError) response.status(500).json({ error: readError.message });
        else response.status(201).json({ ...row, binder_id: binderId, card_id: cardId });
      },
    );
  });
});

app.use((request, response, next) => {
  if (request.method !== "GET" || request.path.startsWith("/api/")) {
    next();
    return;
  }
  response.sendFile(path.join(CLIENT_DIST, "index.html"), (error) => {
    if (error) next();
  });
});

app.listen(5000, () =>
  console.log(
    "Server is running on Port 5000, visit http://localhost:5000/ or http://127.0.0.1:5000 to access your website",
  ),
);
