const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");

// GET /api/transactions - Get all transactions
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, productId, type } = req.query;
    const query = {};

    if (productId) {
      query.productId = productId;
    }

    if (type) {
      query.type = type;
    }

    const transactions = await Transaction.find(query)
      .populate('productId', 'name origin')
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions/:id - Get single transaction
router.get("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('productId', 'name origin currentLocation');

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({ transaction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/transactions - Create a transaction (usually done automatically)
router.post("/", async (req, res) => {
  try {
    const { productId, from, to, type, actor, notes, price, carrier, trackingNumber } = req.body;

    if (!productId || !from || !to || !type) {
      return res.status(400).json({ error: "Missing required fields: productId, from, to, type" });
    }

    const transaction = new Transaction({
      productId,
      from,
      to,
      type,
      actor,
      notes,
      price,
      carrier,
      trackingNumber
    });

    await transaction.save();

    res.status(201).json({
      success: true,
      transaction,
      message: "Transaction recorded"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions/stats - Get transaction statistics
router.get("/stats/overview", async (req, res) => {
  try {
    const totalTransactions = await Transaction.countDocuments();
    const transactionsByType = await Transaction.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);

    const recentTransactions = await Transaction.find()
      .populate('productId', 'name')
      .sort({ timestamp: -1 })
      .limit(5);

    res.json({
      totalTransactions,
      transactionsByType,
      recentTransactions
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;