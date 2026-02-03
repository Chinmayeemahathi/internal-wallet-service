const pool = require('../db');
const { v4: uuid } = require('uuid');

async function getWallet(client, userId, assetId) {
  const { rows } = await client.query(
    `SELECT id FROM wallets WHERE user_id=$1 AND asset_id=$2 FOR UPDATE`,
    [userId, assetId]
  );
  if (!rows.length) throw new Error('Wallet not found');
  return rows[0];
}

async function getBalance(userId, assetId) {
  const { rows } = await pool.query(`
    SELECT COALESCE(SUM(le.amount),0) AS balance
    FROM wallets w
    LEFT JOIN ledger_entries le ON w.id = le.wallet_id
    WHERE w.user_id = $1 AND w.asset_id = $2
  `, [userId, assetId]);

  return rows[0].balance;
}

async function topUp(userId, assetId, amount, key) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query(
      'SELECT id FROM ledger_transactions WHERE idempotency_key=$1',
      [key]
    );
    if (existing.rowCount) {
      await client.query('ROLLBACK');
      return { message: 'Already processed' };
    }

    const userWallet = await getWallet(client, userId, assetId);
    const systemWallet = await getWallet(client, '999', assetId);

    const txId = uuid();

    await client.query(
      'INSERT INTO ledger_transactions VALUES ($1,$2,$3,NOW())',
      [txId, 'TOPUP', key]
    );

    await client.query(
      'INSERT INTO ledger_entries VALUES ($1,$2,$3,$4,NOW())',
      [uuid(), txId, userWallet.id, amount]
    );

    await client.query(
      'INSERT INTO ledger_entries VALUES ($1,$2,$3,$4,NOW())',
      [uuid(), txId, systemWallet.id, -amount]
    );

    await client.query('COMMIT');
    return { message: 'Top-up successful' };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function bonus(userId, assetId, amount, key) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query(
      'SELECT id FROM ledger_transactions WHERE idempotency_key=$1',
      [key]
    );
    if (existing.rowCount) {
      await client.query('ROLLBACK');
      return { message: 'Already processed' };
    }

    const wallet = await getWallet(client, userId, assetId);

    const txId = uuid();

    await client.query(
      'INSERT INTO ledger_transactions VALUES ($1,$2,$3,NOW())',
      [txId, 'BONUS', key]
    );

    await client.query(
      'INSERT INTO ledger_entries VALUES ($1,$2,$3,$4,NOW())',
      [uuid(), txId, wallet.id, amount]
    );

    await client.query('COMMIT');
    return { message: 'Bonus added' };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function spend(userId, assetId, amount, key) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query(
      'SELECT id FROM ledger_transactions WHERE idempotency_key=$1',
      [key]
    );
    if (existing.rowCount) {
      await client.query('ROLLBACK');
      return { message: 'Already processed' };
    }

    const userWallet = await getWallet(client, userId, assetId);

    const balanceRes = await client.query(
      'SELECT COALESCE(SUM(amount),0) AS balance FROM ledger_entries WHERE wallet_id=$1',
      [userWallet.id]
    );

    if (Number(balanceRes.rows[0].balance) < amount) {
      throw new Error('Insufficient balance');
    }

    const systemWallet = await getWallet(client, '999', assetId);

    const txId = uuid();

    await client.query(
      'INSERT INTO ledger_transactions VALUES ($1,$2,$3,NOW())',
      [txId, 'SPEND', key]
    );

    await client.query(
      'INSERT INTO ledger_entries VALUES ($1,$2,$3,$4,NOW())',
      [uuid(), txId, userWallet.id, -amount]
    );

    await client.query(
      'INSERT INTO ledger_entries VALUES ($1,$2,$3,$4,NOW())',
      [uuid(), txId, systemWallet.id, amount]
    );

    await client.query('COMMIT');
    return { message: 'Purchase successful' };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  getBalance,
  topUp,
  bonus,
  spend
};

