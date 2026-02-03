-- Drop existing tables if they exist
DROP TABLE IF EXISTS ledger_entries, ledger_transactions, wallets, users, assets CASCADE;

-- USERS TABLE
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL
);

-- ASSETS TABLE (Types of credits)
CREATE TABLE assets (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

-- WALLETS (Each user has a wallet per asset)
CREATE TABLE wallets (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    asset_id INT REFERENCES assets(id),
    UNIQUE(user_id, asset_id)
);

-- LEDGER TRANSACTIONS (Parent transaction record)
CREATE TABLE ledger_transactions (
    id UUID PRIMARY KEY,
    type TEXT NOT NULL, -- TOPUP, BONUS, SPEND
    idempotency_key TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- LEDGER ENTRIES (Double-entry accounting)
CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY,
    transaction_id UUID REFERENCES ledger_transactions(id),
    wallet_id INT REFERENCES wallets(id),
    amount BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ======================
-- 🌱 SEED DATA
-- ======================

-- ASSET
INSERT INTO assets (name) VALUES ('Gold Coins');   -- id = 1

-- USERS
INSERT INTO users (name) VALUES ('Alice');         -- id = 1
INSERT INTO users (name) VALUES ('Bob');           -- id = 2
INSERT INTO users (id, name) VALUES (999, 'SYSTEM'); -- System user

-- WALLETS (Each user gets Gold Coins wallet)
INSERT INTO wallets (user_id, asset_id) VALUES (1, 1);   -- Alice wallet
INSERT INTO wallets (user_id, asset_id) VALUES (2, 1);   -- Bob wallet
INSERT INTO wallets (user_id, asset_id) VALUES (999, 1); -- System wallet

