import { formatAmount, formatDate } from "./format.js";
import { calculateSubscriptionStats } from "./subscriptionStats.js";
// Dashboard Elements
const balanceOutput = document.querySelector("#balanceOutput");
const totalIncomeOutput = document.querySelector("#totalIncomeOutput");
const totalExpenseOutput = document.querySelector("#totalExpenseOutput");
const subscriptionCostsOutput = document.querySelector("#abonnementsOutput");
const upcomingPaymentsOutput = document.querySelector(
  "#upcomingPaymentsOutput",
);
const expenseChartOutput = document.querySelector("#expenseChartOutput");

// Dashboard
const updateTransactionStats = (transactions) => {
  let income = 0;
  let expense = 0;
  const now = new Date();
  for (const transaction of transactions) {
    const date = new Date(transaction.date + "T00:00:00"); // Uhrzeit auf Mitternacht setzen
    if (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    ) {
      if (transaction.type === "income") {
        income += transaction.amount;
      } else {
        expense += transaction.amount;
      }
    }
  }
  totalIncomeOutput.textContent = formatAmount(income);
  totalExpenseOutput.textContent = formatAmount(expense);
  balanceOutput.textContent = formatAmount(income - expense);
};

const updateSubscriptionCosts = (subscriptions) => {
  const stats = calculateSubscriptionStats(subscriptions);

  subscriptionCostsOutput.textContent = formatAmount(stats.monthlyCosts);
};

const renderUpcomingPayments = (subscriptions) => {
  upcomingPaymentsOutput.innerHTML = "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingPayments = subscriptions
    .filter((subscription) => {
      const paymentDate = new Date(subscription.nextPayment + "T00:00:00");

      return subscription.active && paymentDate >= today;
    })
    .sort((a, b) => {
      return new Date(a.nextPayment) - new Date(b.nextPayment);
    });

  if (upcomingPayments.length === 0) {
    const message = document.createElement("div");

    message.textContent = "Keine anstehenden Zahlungen.";

    message.classList.add(
      "text-center",
      "text-warning",
      "py-4",
      "bg-warning-lt",
    );

    upcomingPaymentsOutput.appendChild(message);
    return;
  }
  for (const subscription of upcomingPayments) {
    const paymentItem = document.createElement("div");
    paymentItem.classList.add(
      "list-group-item",
      "d-flex",
      "align-items-center",
      "gap-3",
    );
    const avatar = document.createElement("span");
    avatar.classList.add("avatar", "bg-green-lt");
    avatar.textContent = subscription.name.slice(0, 2).toUpperCase();
    const paymentDetails = document.createElement("div");
    paymentDetails.classList.add("flex-fill");
    const paymentName = document.createElement("strong");
    paymentName.textContent = subscription.name;
    const paymentDate = document.createElement("div");
    paymentDate.classList.add("text-secondary", "small");
    paymentDate.textContent = formatDate(subscription.nextPayment);
    const paymentAmount = document.createElement("strong");
    paymentAmount.textContent = formatAmount(subscription.amount);

    paymentDetails.append(paymentName, paymentDate);
    paymentItem.appendChild(paymentDetails);
    paymentItem.prepend(avatar);
    paymentItem.append(paymentAmount);
    upcomingPaymentsOutput.append(paymentItem);
  }
};

const renderExpenseChart = (transactions) => {
  const now = new Date();
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

    months.push({
      year: date.getFullYear(),
      month: date.getMonth(),
      label: date.toLocaleString("de-DE", { month: "short" }),
      amount: 0,
    });
  }
  for (const transaction of transactions) {
    if (transaction.type !== "expense") {
      continue;
    }

    const date = new Date(transaction.date + "T00:00:00");

    const month = months.find((month) => {
      return (
        month.year === date.getFullYear() && month.month === date.getMonth()
      );
    });

    if (month) {
      month.amount += transaction.amount;
    }
  }

  expenseChartOutput.innerHTML = "";
  const maxAmount = Math.max(...months.map((month) => month.amount), 1);
  for (const month of months) {
    const chartItem = document.createElement("div");
    const amount = document.createElement("span");
    const bar = document.createElement("i");
    const label = document.createElement("small");

    // Betrag anzeigen
    amount.textContent = formatAmount(month.amount);
    bar.style.height = `${(month.amount / maxAmount) * 100}%`;
    label.textContent = month.label;
    if (month.year === now.getFullYear() && month.month === now.getMonth()) {
      chartItem.classList.add("current");
    }
    chartItem.append(amount, bar, label);
    expenseChartOutput.append(chartItem);
  }
};

export {
  updateTransactionStats,
  updateSubscriptionCosts,
  renderUpcomingPayments,
  renderExpenseChart,
};
