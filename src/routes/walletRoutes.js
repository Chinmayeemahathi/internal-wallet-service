const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');

router.get('/:userId/:assetId/balance', walletController.getBalance);
router.post('/topup', walletController.topUp);
router.post('/bonus', walletController.bonus);
router.post('/spend', walletController.spend);

module.exports = router;
