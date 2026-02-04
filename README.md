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

ENDPOINTS CHECKING:

🔹 1. Get Wallet Balance

GET

http://localhost:3000/wallets/:userId/:assetId/balance

Example
http://localhost:3000/wallets/1/1/balance

Response
{
  "balance": "70"
}

💰 2. Wallet Top-Up (Purchase Credits)

POST

http://localhost:3000/wallets/topup

Headers
Content-Type: application/json
Idempotency-Key: unique-key-123

Body
{
  "userId": 1,
  "assetId": 1,
  "amount": 100
}

Success Response
{
  "message": "Top-up successful"
}

🎁 3. Bonus / Incentive Credits

POST

http://localhost:3000/wallets/bonus

Headers
Content-Type: application/json
Idempotency-Key: bonus-key-456

Body
{
  "userId": 1,
  "assetId": 1,
  "amount": 50
}

Success Response
{
  "message": "Bonus added"
}

🛒 4. Spend Credits (Purchase in App)

POST

http://localhost:3000/wallets/spend

Headers
Content-Type: application/json
Idempotency-Key: spend-key-789

Body
{
  "userId": 1,
  "assetId": 1,
  "amount": 30
}

Success Response
{
  "message": "Purchase successful"
}

Failure Response (Insufficient Balance)
{
  "error": "Insufficient balance"
}

♻️ Idempotency Behavior

If the same request is sent again with the same Idempotency-Key:

{
  "message": "Already processed"
}


This prevents duplicate credits or charges.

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


