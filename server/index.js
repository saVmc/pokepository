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
