-- database: ./data_source.db

-- ===========================================================================
-- Poképository running SQL log!
-- ===========================================================================
-- ---------------------------------------------------------------------------
-- Building the schema
-- ---------------------------------------------------------------------------
-- CREATE TABLE series (serie_id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL, logo TEXT);

-- CREATE TABLE sets (set_id TEXT NOT NULL PRIMARY KEY, serie_id TEXT NOT NULL, name TEXT NOT NULL, logo TEXT, symbol TEXT, release_date TEXT, card_count_official INTEGER, card_count_total INTEGER, FOREIGN KEY (serie_id) REFERENCES series (serie_id));

-- CREATE TABLE cards (card_id TEXT NOT NULL PRIMARY KEY, set_id TEXT NOT NULL, name TEXT NOT NULL, local_id TEXT, category TEXT, rarity TEXT, hp INTEGER, stage TEXT, evolve_from TEXT, retreat INTEGER, illustrator TEXT, regulation_mark TEXT, image_stem TEXT, variant_holo INTEGER NOT NULL DEFAULT 0 CHECK (variant_holo IN (0,1)), variant_normal INTEGER NOT NULL DEFAULT 0 CHECK (variant_normal IN (0,1)), variant_reverse INTEGER NOT NULL DEFAULT 0 CHECK (variant_reverse IN (0,1)), FOREIGN KEY (set_id) REFERENCES sets (set_id));

-- CREATE TABLE card_types (card_id TEXT NOT NULL, type TEXT NOT NULL, PRIMARY KEY (card_id, type), FOREIGN KEY (card_id) REFERENCES cards (card_id) ON DELETE CASCADE);

-- CREATE TABLE card_dex (card_id TEXT NOT NULL, dex_id INTEGER NOT NULL, PRIMARY KEY (card_id, dex_id), FOREIGN KEY (card_id) REFERENCES cards (card_id) ON DELETE CASCADE);

-- CREATE TABLE users (user_id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));

-- CREATE TABLE binders (binder_id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, name TEXT NOT NULL, colour TEXT, symbol TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE);

-- CREATE TABLE binder_cards (binder_id INTEGER NOT NULL, card_id TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0), condition TEXT, notes TEXT, added_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (binder_id, card_id), FOREIGN KEY (binder_id) REFERENCES binders (binder_id) ON DELETE CASCADE, FOREIGN KEY (card_id) REFERENCES cards (card_id));


-- ---------------------------------------------------------------------------
-- Indexes for the potential search screen
-- ---------------------------------------------------------------------------
-- CREATE INDEX idx_cards_set       ON cards (set_id);
-- CREATE INDEX idx_cards_rarity    ON cards (rarity);
-- CREATE INDEX idx_cards_name      ON cards (name);
-- CREATE INDEX idx_cards_hp        ON cards (hp);
-- CREATE INDEX idx_card_types_type ON card_types (type);
-- CREATE INDEX idx_card_dex_dex    ON card_dex (dex_id);
-- CREATE INDEX idx_sets_serie      ON sets (serie_id);

-- -------------------------------------------------------------
-- Seeding from the TCGdex API (scripts/seed-database.js)
-- -------------------------------------------------------------
-- INSERT OR REPLACE INTO series (serie_id, name, logo) VALUES (?, ?, ?);

-- INSERT OR REPLACE INTO sets (set_id, serie_id, name, logo, symbol, release_date, card_count_official, card_count_total) VALUES (?, ?, ?, ?, ?, ?, ?, ?);

-- INSERT OR REPLACE INTO cards (card_id, set_id, name, local_id, image_stem) VALUES (?, ?, ?, ?, ?);

-- INSERT OR IGNORE INTO card_types (card_id, type) SELECT ?, ? WHERE EXISTS (SELECT 1 FROM cards WHERE card_id = ?);

-- INSERT OR IGNORE INTO card_dex (card_id, dex_id) SELECT ?, ? WHERE EXISTS (SELECT 1 FROM cards WHERE card_id = ?);

-- UPDATE cards SET rarity = ? WHERE card_id = ? AND rarity IS NULL;

-- ---------------------------------------------------------------------------
-- Sample collection random stuff
-- ---------------------------------------------------------------------------
-- INSERT OR IGNORE INTO users (user_id, username, email, password_hash)
-- VALUES (1, 'farley', 'farley@example.test', '$2b$12$demoHashNotARealPassword');

-- INSERT OR IGNORE INTO binders (binder_id, user_id, name, colour, symbol)
-- VALUES (1, 1, 'Tuff Stuff',        '#a35ecf', 'fire'),
--        (2, 1, 'Yi Ping''s Pokemon', '#ffd76a', 'star'),
--        (3, 1, 'Empty Sleeve',      '#45a7f5', 'water');

-- INSERT OR IGNORE INTO binder_cards (binder_id, card_id, quantity, condition)
-- VALUES (1, 'base1-4',    1, 'NM'),
--        (1, 'base1-58',   3, 'LP'),
--        (1, 'xy12-100',   1, 'NM'),
--        (2, 'sv03.5-166', 2, 'NM'),
--        (2, 'sv06.5-095', 1, 'NM'),
--        (2, 'me02.5-262', 1, 'NM');

-- ---------------------------------------------------------------------------
-- wishlist support :D
-- ---------------------------------------------------------------------------
-- SELECT binder_id, name, colour, symbol FROM binders ORDER BY binder_id;

-- ALTER TABLE binders ADD COLUMN kind TEXT NOT NULL DEFAULT 'collection';
-- INSERT INTO binders (user_id, name, colour, symbol, kind) VALUES (1, 'Wants', '#8b769f', 'star', 'wishlist');

-- ---------------------------------------------------------------------------
-- collection of some freesh stats for the home page 
-- sample output below is from data_source.db for user_id = 1 (farley)!
-- ---------------------------------------------------------------------------

-- SELECT (SELECT COUNT(*) FROM binders WHERE user_id = 1) AS binders,
--        (SELECT COALESCE(SUM(bc.quantity), 0)
--           FROM binder_cards bc
--           JOIN binders b ON b.binder_id = bc.binder_id
--          WHERE b.user_id = 1 AND b.kind = 'collection') AS cards,
--        (SELECT COUNT(DISTINCT bc.card_id)
--           FROM binder_cards bc
--           JOIN binders b ON b.binder_id = bc.binder_id
--          WHERE b.user_id = 1 AND b.kind = 'collection') AS unique_cards,
--        (SELECT COUNT(DISTINCT bc.card_id)
--           FROM binder_cards bc
--           JOIN binders b ON b.binder_id = bc.binder_id
--          WHERE b.user_id = 1 AND b.kind = 'wishlist') AS wishlist;

-- Output:
--
-- binders  cards  unique_cards  wishlist
-- 4        26     18            7
--
-- The 'by type' thingo
--
-- SELECT ct.type, COUNT(DISTINCT bc.card_id) AS owned
--   FROM binder_cards bc
--   JOIN binders b ON b.binder_id = bc.binder_id
--   JOIN card_types ct ON ct.card_id = bc.card_id
--  WHERE b.user_id = 1 AND b.kind = 'collection'
--  GROUP BY ct.type
--  ORDER BY owned DESC, ct.type;
--
-- Output:
--
-- type        owned
-- Grass       5
-- Fire        3
-- Lightning   3
-- Colorless   2
-- Darkness    2

-- Most-owned cards!
--
-- SELECT c.name, SUM(bc.quantity) AS copies
--   FROM binder_cards bc
--   JOIN binders b ON b.binder_id = bc.binder_id
--   JOIN cards c ON c.card_id = bc.card_id
--  WHERE b.user_id = 1 AND b.kind = 'collection'
--  GROUP BY c.name
--  ORDER BY copies DESC, c.name
--  LIMIT 5;
--
-- Output:
--
-- name         copies
-- Ceruledge    4
-- Pikachu      4
-- Bulbasaur    3
-- N's PP Up    2
-- Venusaur     2

-- Rarity breakdown!!
--
-- SELECT COALESCE(c.rarity, 'Unrecorded') AS rarity,
--        COUNT(DISTINCT bc.card_id) AS owned
--   FROM binder_cards bc
--   JOIN binders b ON b.binder_id = bc.binder_id
--   JOIN cards c ON c.card_id = bc.card_id
--  WHERE b.user_id = 1 AND b.kind = 'collection'
--  GROUP BY rarity
--  ORDER BY owned DESC;
--
-- Output:
--
-- rarity              owned
-- Illustration rare   5
-- Uncommon            3
-- Rare                3
-- Common              3
-- Ultra Rare          2
-- Promo               1
