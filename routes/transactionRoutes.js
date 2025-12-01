const express = require('express');
const { route } = require('./userRoutes');
const { addTransaction } = require('../controllers/transactionController');
const { getAllTransactions } = require('../controllers/transactionController');

//router object
const router = express.Router();

//routes
//transaction post method
router.post('/add-transaction',addTransaction);

//get all transactions
router.post('/get-transactions',getAllTransactions);

module.exports = router;