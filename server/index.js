const crypto = require("crypto");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const express = require("express");

const DB_PATH = path.join(__dirname, "..", "database", "data_source.db");
const db = new sqlite3.Database(DB_PATH);

const CLIENT_DIST = path.join(__dirname, "..", "client", "dist");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(CLIENT_DIST));

const SESSION_COOKIE = "pokepository_session";
const IN_PRODUCTION = process.env.NODE_ENV === "production";
const SESSION_SECRET =
  process.env.SESSION_SECRET ?? "pokepository-dev-only-secret";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const SCRYPT_BYTES = 64;
const USERNAME_SHAPE = /^[a-z0-9_]{3,20}$/i;
const AVATAR_SHAPE = /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, SCRYPT_BYTES).toString("hex");
  return `scrypt$${salt}$${key}`;
}

function passwordMatches(password, stored) {
  const parts = typeof stored === "string" ? stored.split("$") : [];
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const want = Buffer.from(parts[2], "hex");
  if (want.length !== SCRYPT_BYTES) return false;
  return crypto.timingSafeEqual(
    want,
    crypto.scryptSync(password, parts[1], SCRYPT_BYTES),
  );
}

function signSession(userId) {
  const mac = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(String(userId))
    .digest("hex");
  return `${userId}.${mac}`;
}

function readSession(request) {
  let raw = null;
  for (const part of String(request.headers.cookie ?? "").split(";")) {
    const at = part.indexOf("=");
    if (at !== -1 && part.slice(0, at).trim() === SESSION_COOKIE) {
      raw = decodeURIComponent(part.slice(at + 1).trim());
    }
  }
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  if (dot < 1) return null;
  const id = raw.slice(0, dot);
  const given = Buffer.from(raw.slice(dot + 1), "hex");
  const want = crypto.createHmac("sha256", SESSION_SECRET).update(id).digest();
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
    return null;
  }
  const parsed = Number(id);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function requireUser(request, response, next) {
  const userId = readSession(request);
  if (!userId) {
    response.status(401).json({ error: "Not signed in" });
    return;
  }
  request.userId = userId;
  next();
}

function sendSession(response, user, status) {
  response
    .cookie(SESSION_COOKIE, signSession(user.user_id), {
      httpOnly: true,
      sameSite: "lax",
      secure: IN_PRODUCTION,
      maxAge: SESSION_MAX_AGE,
    })
    .status(status)
    .json({
      user_id: user.user_id,
      username: user.username,
      display_name: user.display_name,
      avatar: user.avatar ?? null,
    });
}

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
    types: facetSql("ct.type", "JOIN card_types ct ON ct.card_id = c.card_id"),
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
      else
        response.json({ ...row, types: row.types ? row.types.split(",") : [] });
    },
  );
});

const BINDER_KINDS = ["collection", "wishlist"];

app.get("/api/binders", requireUser, (request, response) => {
  const kind = request.query.kind;
  if (kind !== undefined && !BINDER_KINDS.includes(kind)) {
    response.status(400).json({ error: "Bad binder kind" });
    return;
  }

  const filter = kind
    ? "WHERE b.user_id = ? AND b.kind = ?"
    : "WHERE b.user_id = ?";
  const params = kind ? [request.userId, kind] : [request.userId];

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
          JOIN cards c   ON c.card_id   = bc.card_id
          JOIN binders b ON b.binder_id = bc.binder_id
         WHERE c.image_stem IS NOT NULL AND b.user_id = ?
         GROUP BY bc.binder_id, c.card_id
      )
     WHERE seat <= 3`;

  db.all(listSql, params, (listError, binders) => {
    if (listError) {
      response.status(500).json({ error: listError.message });
      return;
    }
    db.all(previewSql, [request.userId], (previewError, rows) => {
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

app.delete("/api/binders/:id", requireUser, (request, response) => {
  const binderId = Number(request.params.id);
  if (!Number.isInteger(binderId)) {
    response.status(400).json({ error: "Bad binder id" });
    return;
  }

  db.get(
    "SELECT binder_id FROM binders WHERE binder_id = ? AND user_id = ?",
    [binderId, request.userId],
    (findError, binder) => {
      if (findError) {
        response.status(500).json({ error: findError.message });
        return;
      }
      if (!binder) {
        response.status(404).json({ error: "No such binder" });
        return;
      }

      db.run(
        "DELETE FROM binder_cards WHERE binder_id = ?",
        [binderId],
        function cleared(cardsError) {
          if (cardsError) {
            response.status(500).json({ error: cardsError.message });
            return;
          }
          const dropped = this.changes;
          db.run(
            "DELETE FROM binders WHERE binder_id = ? AND user_id = ?",
            [binderId, request.userId],
            (binderError) => {
              if (binderError) {
                response.status(500).json({ error: binderError.message });
              } else {
                response.json({ binder_id: binderId, cards_removed: dropped });
              }
            },
          );
        },
      );
    },
  );
});

app.delete("/api/binder-cards", requireUser, (request, response) => {
  const binderId = Number(request.body?.binder_id);
  const cardId = String(request.body?.card_id ?? "");
  const condition = request.body?.condition;
  const onlyOne = condition !== undefined && condition !== null;

  if (!Number.isInteger(binderId) || !cardId) {
    response.status(400).json({ error: "binder_id and card_id are required" });
    return;
  }

  const sql = `DELETE FROM binder_cards
                WHERE binder_id = ? AND card_id = ?
                  ${onlyOne ? "AND condition = ?" : ""}
                  AND EXISTS (SELECT 1 FROM binders
                               WHERE binder_id = ? AND user_id = ?)`;
  const params = onlyOne
    ? [binderId, cardId, condition, binderId, request.userId]
    : [binderId, cardId, binderId, request.userId];

  db.run(sql, params, function removed(error) {
    if (error) response.status(500).json({ error: error.message });
    else if (this.changes === 0) {
      response.status(404).json({ error: "That card is not in the binder" });
    } else response.json({ removed: this.changes });
  });
});

const COLOUR_SHAPE = /^#[0-9a-f]{6}$/i;

app.post("/api/binders", requireUser, (request, response) => {
  const name = String(request.body?.name ?? "").trim();
  const colour = String(request.body?.colour ?? "");
  const symbol = request.body?.symbol ? String(request.body.symbol) : null;
  const kind = String(request.body?.kind ?? "collection");

  if (name.length < 1 || name.length > 40) {
    response.status(400).json({ error: "Binder names are 1 to 40 characters" });
    return;
  }
  if (!COLOUR_SHAPE.test(colour)) {
    response.status(400).json({ error: "That colour is not a hex code" });
    return;
  }
  if (!BINDER_KINDS.includes(kind)) {
    response.status(400).json({ error: "Bad binder kind" });
    return;
  }

  db.run(
    `INSERT INTO binders (user_id, name, colour, symbol, kind)
          VALUES (?, ?, ?, ?, ?)`,
    [request.userId, name, colour, symbol, kind],
    function inserted(error) {
      if (error) response.status(500).json({ error: error.message });
      else response.status(201).json({ binder_id: this.lastID });
    },
  );
});

const rows = (sql, params) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (error, found) => {
      if (error) reject(error);
      else resolve(found);
    });
  });

const OWNED = `FROM binder_cards bc
                JOIN binders b ON b.binder_id = bc.binder_id
               WHERE b.user_id = ? AND b.kind = 'collection'`;

app.get("/api/stats", requireUser, async (request, response) => {
  const me = request.userId;
  try {
    const [totals] = await rows(
      `SELECT
         (SELECT COUNT(*) FROM binders WHERE user_id = ?) AS binders,
         (SELECT COALESCE(SUM(bc.quantity), 0) ${OWNED}) AS cards,
         (SELECT COUNT(DISTINCT bc.card_id) ${OWNED}) AS unique_cards,
         (SELECT COUNT(DISTINCT bc.card_id)
            FROM binder_cards bc
            JOIN binders b ON b.binder_id = bc.binder_id
           WHERE b.user_id = ? AND b.kind = 'wishlist') AS wishlist`,
      [me, me, me, me],
    );

    const recent = await rows(
      `SELECT c.card_id, c.name, c.image_stem, c.local_id,
              bc.binder_id,
              s.set_id, s.name AS set_name, s.logo AS set_logo,
              MAX(bc.added_at) AS added_at
         FROM binder_cards bc
         JOIN binders b ON b.binder_id = bc.binder_id
         JOIN cards c ON c.card_id = bc.card_id
         JOIN sets s ON s.set_id = c.set_id
        WHERE b.user_id = ? AND b.kind = 'collection'
          AND c.image_stem IS NOT NULL
        GROUP BY c.card_id
        ORDER BY added_at DESC, c.card_id
        LIMIT 8`,
      [me],
    );

    const types = await rows(
      `SELECT ct.type, COUNT(DISTINCT bc.card_id) AS owned
         FROM binder_cards bc
         JOIN binders b ON b.binder_id = bc.binder_id
         JOIN card_types ct ON ct.card_id = bc.card_id
        WHERE b.user_id = ? AND b.kind = 'collection'
        GROUP BY ct.type
        ORDER BY owned DESC, ct.type`,
      [me],
    );

    const top = await rows(
      `SELECT c.name, SUM(bc.quantity) AS copies
         FROM binder_cards bc
         JOIN binders b ON b.binder_id = bc.binder_id
         JOIN cards c ON c.card_id = bc.card_id
        WHERE b.user_id = ? AND b.kind = 'collection'
        GROUP BY c.name
        ORDER BY copies DESC, c.name
        LIMIT 5`,
      [me],
    );

    const rarity = await rows(
      `SELECT COALESCE(c.rarity, 'Unrecorded') AS rarity,
              COUNT(DISTINCT bc.card_id) AS owned
         FROM binder_cards bc
         JOIN binders b ON b.binder_id = bc.binder_id
         JOIN cards c ON c.card_id = bc.card_id
        WHERE b.user_id = ? AND b.kind = 'collection'
        GROUP BY rarity
        ORDER BY owned DESC, rarity
        LIMIT 5`,
      [me],
    );

    const sets = await rows(
      `SELECT s.name, s.symbol,
              COUNT(DISTINCT bc.card_id) AS owned,
              s.card_count_official AS total
         FROM binder_cards bc
         JOIN binders b ON b.binder_id = bc.binder_id
         JOIN cards c ON c.card_id = bc.card_id
         JOIN sets s ON s.set_id = c.set_id
        WHERE b.user_id = ? AND b.kind = 'collection'
        GROUP BY s.set_id
       HAVING total > 0
        ORDER BY CAST(owned AS REAL) / total DESC, owned DESC
        LIMIT 5`,
      [me],
    );

    response.json({ totals, recent, types, top, rarity, sets });
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
});

app.patch("/api/account", requireUser, (request, response) => {
  const displayName = String(request.body?.display_name ?? "").trim();
  const avatar = request.body?.avatar ?? null;

  if (displayName.length < 1 || displayName.length > 40) {
    response
      .status(400)
      .json({ error: "Display names are 1 to 40 characters" });
    return;
  }
  if (avatar !== null && !AVATAR_SHAPE.test(String(avatar))) {
    response.status(400).json({ error: "That photo is not an image" });
    return;
  }

  db.run(
    "UPDATE users SET display_name = ?, avatar = ? WHERE user_id = ?",
    [displayName, avatar, request.userId],
    (error) => {
      if (error) {
        response.status(500).json({ error: error.message });
        return;
      }
      db.get(
        "SELECT user_id, username, display_name, avatar FROM users WHERE user_id = ?",
        [request.userId],
        (readError, user) => {
          if (readError)
            response.status(500).json({ error: readError.message });
          else response.json({ user });
        },
      );
    },
  );
});

app.get("/api/binder/:id", requireUser, (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) {
    response.status(400).json({ error: "Bad binder id" });
    return;
  }

  db.get(
    `SELECT binder_id, name, colour, symbol, kind
       FROM binders WHERE binder_id = ? AND user_id = ?`,
    [id, request.userId],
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

app.post("/api/binder-cards", requireUser, (request, response) => {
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
     WHERE EXISTS (SELECT 1 FROM binders WHERE binder_id = ? AND user_id = ?)
       AND EXISTS (SELECT 1 FROM cards   WHERE card_id   = ?)
        ON CONFLICT (binder_id, card_id, condition)
        DO UPDATE SET quantity = binder_cards.quantity + 1`;

  const params = [
    binderId,
    cardId,
    condition,
    binderId,
    request.userId,
    cardId,
  ];

  db.run(sql, params, function (error) {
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
        else
          response
            .status(201)
            .json({ ...row, binder_id: binderId, card_id: cardId });
      },
    );
  });
});

app.post("/api/signup", (request, response) => {
  const username = String(request.body?.username ?? "").trim();
  const displayName = String(request.body?.display_name ?? "").trim();
  const password = String(request.body?.password ?? "");
  const avatar = request.body?.avatar ?? null;

  if (!USERNAME_SHAPE.test(username)) {
    response
      .status(400)
      .json({ error: "Usernames are 3 to 20 letters, numbers or underscores" });
    return;
  }
  if (password.length < 8) {
    response
      .status(400)
      .json({ error: "Passwords need at least 8 characters" });
    return;
  }
  if (avatar !== null && !AVATAR_SHAPE.test(String(avatar))) {
    response.status(400).json({ error: "That photo is not an image" });
    return;
  }

  db.run(
    `INSERT INTO users (username, display_name, avatar, password_hash)
          VALUES (?, ?, ?, ?)`,
    [username, displayName || username, avatar, hashPassword(password)],
    function (error) {
      if (error) {
        const taken = /UNIQUE/i.test(error.message);
        response
          .status(taken ? 409 : 500)
          .json({ error: taken ? "That username is taken" : error.message });
        return;
      }
      sendSession(
        response,
        {
          user_id: this.lastID,
          username,
          display_name: displayName || username,
          avatar,
        },
        201,
      );
    },
  );
});

app.post("/api/login", (request, response) => {
  const username = String(request.body?.username ?? "").trim();
  const password = String(request.body?.password ?? "");

  db.get(
    `SELECT user_id, username, display_name, avatar, password_hash
       FROM users WHERE username = ?`,
    [username],
    (error, user) => {
      if (error) {
        response.status(500).json({ error: error.message });
        return;
      }
      if (!user || !passwordMatches(password, user.password_hash)) {
        response.status(401).json({ error: "Wrong username or password" });
        return;
      }
      sendSession(response, user, 200);
    },
  );
});

app.post("/api/logout", (request, response) => {
  response
    .clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      sameSite: "lax",
      secure: IN_PRODUCTION,
    })
    .json({ signed_out: true });
});

app.get("/api/me", (request, response) => {
  const userId = readSession(request);
  if (!userId) {
    response.json({ user: null });
    return;
  }
  db.get(
    "SELECT user_id, username, display_name, avatar FROM users WHERE user_id = ?",
    [userId],
    (error, user) => {
      if (error) response.status(500).json({ error: error.message });
      else response.json({ user: user ?? null });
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

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () =>
  console.log(
    `Server is running on Port ${PORT}, visit http://localhost:${PORT}/ or http://127.0.0.1:${PORT} to access your website`,
  ),
);
