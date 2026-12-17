import express from "express";
import Subscription from "../models/Subscription.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const subscription = await Subscription.findAll();

    res.json({
      success: true,
      data: subscription,
      count: subscription.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Fehler beim Abrufen der Abonnements",
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, amount, category, interval, nextPayment, active } = req.body;
    const subscription = await Subscription.create({
      name,
      amount,
      category,
      interval,
      nextPayment,
      active,
    });
    res.status(201).json({
      success: true,
      data: subscription,
      message: "Abonnement erfolgreich erstellt",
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
      message: "Fehler beim Erstellen des Abonnements",
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const subscriptionId = req.params.id;
    const subscription = await Subscription.findByPk(subscriptionId);
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Abonnement nicht gefunden",
      });
    }
    res.status(200).json({
      success: true,
      data: subscription,
      message: "Abonnement erfolgreich gefunden",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Fehler beim Abrufen des Abonnements",
    });
  }
});

router.put("/:id", async (req, res) => {
  const subscriptionId = req.params.id;
  try {
    const { name, amount, category, interval, nextPayment, active } = req.body;
    const subscription = await Subscription.findByPk(subscriptionId);
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Abonnement nicht gefunden",
      });
    }
    await subscription.update({
      name,
      amount,
      category,
      interval,
      nextPayment,
      active,
    });
    res.status(200).json({
      success: true,
      data: subscription,
      message: "Abonnement erfolgreich aktualisiert",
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
      message: "Fehler beim Aktualisieren des Abonnements",
    });
  }
});

router.delete("/:id", async (req, res) => {
  const subscriptionId = req.params.id;
  try {
    const subscription = await Subscription.findByPk(subscriptionId);
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Abonnement nicht gefunden",
      });
    }
    await subscription.destroy();
    res.status(200).json({
      success: true,
      message: "Abonnement erfolgreich gelöscht",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Fehler beim Löschen des Abonnements",
    });
  }
});

export default router;
