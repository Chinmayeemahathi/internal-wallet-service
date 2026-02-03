const walletService = require('../services/walletService');

exports.getBalance = async (req, res) => {
  const { userId, assetId } = req.params;
  const balance = await walletService.getBalance(userId, assetId);
  res.json({ balance });
};

exports.topUp = async (req, res) => {
  const { userId, assetId, amount } = req.body;
  const key = req.headers['idempotency-key'];
  const result = await walletService.topUp(userId, assetId, amount, key);
  res.json(result);
};

exports.bonus = async (req, res) => {
  const { userId, assetId, amount } = req.body;
  const key = req.headers['idempotency-key'];
  const result = await walletService.bonus(userId, assetId, amount, key);
  res.json(result);
};

exports.spend = async (req, res, next) => {
  try {
    const { userId, assetId, amount } = req.body;
    const key = req.headers['idempotency-key'];
    const result = await walletService.spend(userId, assetId, amount, key);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

