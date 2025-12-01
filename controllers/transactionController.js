const transactionModel = require('../models/transactionModel');
const moment = require('moment');

// Get all transactions
const getAllTransactions = async (req, res) => {
  try {
    const { frequency, selectedDate, userid, type } = req.body;

    if (!userid) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    let dateFilter = {};

    // Custom date range
    if (selectedDate && selectedDate.length === 2) {
      dateFilter = {
        $gte: new Date(selectedDate[0]),
        $lte: new Date(selectedDate[1]),
      };
    } else if (frequency) {
      // Last n days
      dateFilter = {
        $gte: moment().subtract(Number(frequency), 'days').toDate(),
      };
    }

    // Build query
    let query = { userid, date: dateFilter };
    if (type && type !== "all") query.type = type;

    const transactions = await transactionModel.find(query).sort({ date: -1 }); // latest first

    res.status(200).json(transactions);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
      error: error.message,
    });
  }
};

// Add a new transaction
const addTransaction = async (req, res) => {
  try {
    const newTransaction = new transactionModel(req.body);
    await newTransaction.save();
    res.status(201).json({ success: true, message: 'Transaction added successfully' });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: 'Failed to add transaction',
      error: error.message,
    });
  }
};

module.exports = { getAllTransactions, addTransaction };
