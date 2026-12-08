-- Poképository schematiccc for all my creationsss yeaaahhhhhhh
-- to run: `` node scripts/seed-database.js --schema-only ``

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS binder_cards;
DROP TABLE IF EXISTS binders;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS card_dex;
DROP TABLE IF EXISTS card_types;
DROP TABLE IF EXISTS cards;
DROP TABLE IF EXISTS sets;
DROP TABLE IF EXISTS series;

-- an era, e.g. 'Black & White', ->> this is the widest grouping the API will give me, sigh
CREATE TABLE series (
    serie_id      TEXT    NOT NULL PRIMARY KEY,
    name          TEXT    NOT NULL,
    logo          TEXT
);

-- a single expansion, e.g. 'Prismatic Evolutions', 
-- and as mentioned in my documentation (i hope?), many sets to one series relationship.
CREATE TABLE sets (
    set_id              TEXT    NOT NULL PRIMARY KEY,
    serie_id            TEXT    NOT NULL,
    name                TEXT    NOT NULL,
    logo                TEXT,
    symbol              TEXT,
    release_date        TEXT,
    card_count_official INTEGER,
    card_count_total    INTEGER,
    FOREIGN KEY (serie_id) REFERENCES series (serie_id)
);

-- One singular card, be it a Bulbasaur, or a Gardevoir, many to one because many cards in  one set.
CREATE TABLE cards (
    card_id         TEXT    NOT NULL PRIMARY KEY,
    set_id          TEXT    NOT NULL,
    name            TEXT    NOT NULL,
    local_id        TEXT,
    category        TEXT,
    rarity          TEXT,
    hp              INTEGER,
    stage           TEXT,
    evolve_from     TEXT,
    retreat         INTEGER,
    illustrator     TEXT,
    regulation_mark TEXT,
    image_stem      TEXT,
    variant_holo    INTEGER NOT NULL DEFAULT 0 CHECK (variant_holo IN (0, 1)),
    variant_normal  INTEGER NOT NULL DEFAULT 0 CHECK (variant_normal IN (0, 1)),
    variant_reverse INTEGER NOT NULL DEFAULT 0 CHECK (variant_reverse IN (0, 1)),
    FOREIGN KEY (set_id) REFERENCES sets (set_id)
);

-- note a card may be dual-type, so unfortunately types cannot live in a cards column :C
CREATE TABLE card_types (
    card_id TEXT NOT NULL,
    type    TEXT NOT NULL,
    PRIMARY KEY (card_id, type),
    FOREIGN KEY (card_id) REFERENCES cards (card_id) ON DELETE CASCADE
);

-- ANOTHER note a card may reference several Pokedex numbers (e.g. Celebi & Venusaur Tag Team).
CREATE TABLE card_dex (
    card_id TEXT    NOT NULL,
    dex_id  INTEGER NOT NULL,
    PRIMARY KEY (card_id, dex_id),
    FOREIGN KEY (card_id) REFERENCES cards (card_id) ON DELETE CASCADE
);

-- users.
-- 8/12 see comments below
CREATE TABLE users (
    user_id       INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    -- ↓↓ what gets typed to log in, so it has to be unique! ↓↓ 
    username      TEXT    NOT NULL UNIQUE,
    -- ↓↓ what the app shows you as. can be anything and can repeat ↓↓ 
    display_name  TEXT,
    -- ↓↓ avatar is just a small square photo, in the table as a data URL ↓↓ 
    avatar        TEXT,
    password_hash TEXT    NOT NULL,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- another one to many bc a user can own many binders, so the child stores the parent id
-- 5/12 added 'kind' to intergrate a wishlist feature

CREATE TABLE binders (
    binder_id  INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    name       TEXT    NOT NULL,
    colour     TEXT,
    symbol     TEXT,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    kind       TEXT    NOT NULL DEFAULT 'collection',
    FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
);

-- a binder holds many cards, a card sits in many binders, so its a..... many to many :]
CREATE TABLE binder_cards (
    binder_id INTEGER NOT NULL,
    card_id   TEXT    NOT NULL,
    quantity  INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    condition TEXT    NOT NULL DEFAULT '',
    notes     TEXT,
    added_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    -- 7/12 condition is part of the key so a Near Mint copy and a
    -- Lightly Played copy of the same card are two separate rows
    PRIMARY KEY (binder_id, card_id, condition),
    FOREIGN KEY (binder_id) REFERENCES binders (binder_id) ON DELETE CASCADE,
    FOREIGN KEY (card_id)   REFERENCES cards (card_id)
);

-- these are for my planned search menu overhaul for later... shh
CREATE INDEX idx_cards_set        ON cards (set_id);
CREATE INDEX idx_cards_rarity     ON cards (rarity);
CREATE INDEX idx_cards_name       ON cards (name);
CREATE INDEX idx_cards_hp         ON cards (hp);
CREATE INDEX idx_card_types_type  ON card_types (type);
CREATE INDEX idx_card_dex_dex     ON card_dex (dex_id);
CREATE INDEX idx_sets_serie       ON sets (serie_id);
