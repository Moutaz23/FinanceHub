import express from "express";
import Transaction from "../models/Transaction.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.findAll();

    res.json({
      success: true,
      data: transactions,
      count: transactions.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Fehler beim Abrufen der Transaktionen",
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, amount, type, category, date } = req.body;
    const transaction = await Transaction.create({
      title,
      amount,
      type,
      category,
      date,
    });
    res.status(201).json({
      success: true,
      data: transaction,
      message: "Transaktion erfolgreich erstellt",
    });
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: error.errors.map((validationError) => validationError.message),
      });
    }
    res.status(500).json({
      success: false,
      message: "Fehler beim Erstellen der Transaktion",
    });
  }
});

router.get("/:id", async (req, res) => {
  const transactionId = req.params.id;
  try {
    const transaction = await Transaction.findByPk(transactionId);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaktion nicht gefunden",
      });
    }
    res.status(200).json({
      success: true,
      data: transaction,
      message: "Transaktion erfolgreich gefunden",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Fehler beim Abrufen der Transaktion",
    });
  }
});

router.put("/:id", async (req, res) => {
  const transactionId = req.params.id;
  try {
    const { title, amount, type, category, date } = req.body;
    const transaction = await Transaction.findByPk(transactionId);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaktion nicht gefunden",
      });
    }
    await transaction.update({
      title,
      amount,
      type,
      category,
      date,
    });
    res.status(200).json({
      success: true,
      data: transaction,
      message: "Transaktion erfolgreich aktualisiert",
    });
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: error.errors.map((validationError) => validationError.message),
      });
    }
    res.status(500).json({
      success: false,
      message: "Fehler beim Aktualisieren der Transaktion",
    });
  }
});

router.delete("/:id", async (req, res) => {
  const transactionId = req.params.id;
  try {
    const transaction = await Transaction.findByPk(transactionId);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaktion nicht gefunden",
      });
    }
    await transaction.destroy();
    res.status(200).json({
      success: true,
      message: "Transaktion erfolgreich gelöscht",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Fehler beim Löschen der Transaktion",
    });
  }
});

export default router;
