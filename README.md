🏦 Internal Wallet Service

A transactional, ledger-based wallet system for managing application-specific virtual credits (e.g., Gold Coins, Reward Points) in a high-traffic environment such as a gaming or loyalty platform.

This is a closed-loop system: credits exist only within the application and cannot be transferred externally. The system prioritizes data integrity, consistency, and auditability under concurrent usage.

🚀 Tech Stack

Backend: Node.js + Express

Database: PostgreSQL

Containerization: Docker + Docker Compose

Why this stack?

PostgreSQL provides strong ACID guarantees and row-level locking.

Node.js + Express enables fast API development and is widely used in production systems.

Docker ensures the project runs consistently on any machine.

🧠 System Design Overview

This wallet uses a ledger-based (double-entry) architecture, similar to financial systems.

Instead of storing a mutable balance, we:

Record every credit/debit as an immutable ledger entry

Derive wallet balance by summing transactions

This guarantees:

No lost transactions

Full audit trail

High data integrity

🗄 Database Schema
Core Tables
Table	Purpose
users	Application users
assets	Types of credits (e.g., Gold Coins)
wallets	A wallet per user per asset
ledger_transactions	Parent record for each operation
ledger_entries	Double-entry credit/debit records

🌱 Seed Data

The system auto-loads initial data using seed.sql:
Asset: Gold Coins
Users: Alice (1), Bob (2)
System account: SYSTEM (999)

Wallets created for each user + system

🧾 API Endpoints
🔹 Get Balance
GET /wallets/:userId/:assetId/balance

🔹 Top-Up (Purchase Credits)
POST /wallets/topup
Headers: Idempotency-Key
Body: { userId, assetId, amount }

🔹 Bonus (Free Credits)
POST /wallets/bonus
Headers: Idempotency-Key
Body: { userId, assetId, amount }

🔹 Spend (Purchase Inside App)
POST /wallets/spend
Headers: Idempotency-Key
Body: { userId, assetId, amount }

🔒 Concurrency Handling

To prevent race conditions (e.g., double spending):
We use database transactions
Wallet rows are locked using:

SELECT ... FOR UPDATE

This ensures that only one transaction can modify a wallet at a time.

♻️ Idempotency

Each transaction requires an Idempotency-Key header.

The key is stored in ledger_transactions

Duplicate requests with the same key are ignored

Prevents double charging or duplicate credits due to retries

🧮 Ledger-Based Accounting

Each transaction writes entries like:

Wallet	Amount
User wallet	+100
System wallet	-100

Balances are calculated as:

SUM(ledger_entries.amount)


This ensures auditability and accuracy.

🐳 Running the Project
1️⃣ Start Containers
docker-compose up --build

2️⃣ Services Started

API → http://localhost:3000

PostgreSQL → port 5432

Database and seed data load automatically.

🧪 Example Test Flow
Add 100 Coins to Alice
POST /wallets/topup
Idempotency-Key: t1
{
  "userId": 1,
  "assetId": 1,
  "amount": 100
}

Spend 30 Coins
POST /wallets/spend
Idempotency-Key: t2
{
  "userId": 1,
  "assetId": 1,
  "amount": 30
}

Check Balance
GET /wallets/1/1/balance


Result:

{ "balance": "70" }

🌟 Engineering Highlights

✔ ACID-compliant transactions
✔ Row-level locking to prevent race conditions
✔ Idempotent APIs
✔ Double-entry ledger architecture
✔ Fully Dockerized setup

📌 Future Improvements

Deadlock-safe multi-wallet locking order

Caching layer (Redis) for read-heavy balance queries

Authentication & authorization

Deployment to cloud (AWS/GCP/Azure)

