import express from "express";
import sequelize from "./models/database.js";
import transactionRouter from "./routes/transactions.js";
import subscriptionRouter from "./routes/subscriptions.js";

const app = express();
const PORT = 3000;
const IP = "127.0.0.1";

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.json());
app.use("/sweetalert2", express.static("node_modules/sweetalert2/dist"));

app.use("/api/transactions", transactionRouter);
app.use("/api/subscriptions", subscriptionRouter);

app.get("/dashboard", (req, res) => {
  res.render("dashboard", {
    pageTitle: "FinanceHub",
    description: "Mein persönlicher Finanzmanager",
    activePage: "dashboard",
  });
});

app.get("/subscriptions", (req, res) => {
  res.render("subscriptions", {
    pageTitle: "Abonnements",
    description: "Meine Abonnements verwalten",
    activePage: "subscriptions",
  });
});
app.get("/", (req, res) => {
  res.redirect("/dashboard");
});

try {
  await sequelize.authenticate();
  console.log("Die Verbindung wurde erfolgreich hergestellt.");
  await sequelize.sync();
} catch (error) {
  console.error("Fehler beim Herstellen der Verbindung:", error);
  process.exit(1);
}

app.listen(PORT, IP, () => {
  console.log(`Server is running on http://${IP}:${PORT}`);
});
