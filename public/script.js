import { makeRequest } from "./js/api.js";

import {
  updateTransactionStats,
  updateSubscriptionCosts,
  renderUpcomingPayments,
  renderExpenseChart,
} from "./js/dashboard.js";
import { renderTransactions } from "./js/transactions.js";
import {
  showError,
  hideError,
  showSuccess,
  hideSuccess,
  confirmDelete,
} from "./js/dom.js";

document.addEventListener("DOMContentLoaded", function () {
  // DOM Elements
  const newTransactionButton = document.querySelector("#newTransactionButton");
  const transactionForm = document.querySelector("#transactionForm");
  const transactionSearch = document.querySelector("#transactionSearch");
  const transactionTypeFilter = document.querySelector(
    "#transactionTypeFilter",
  );
  const transactionSort = document.querySelector("#transactionSort");
  const transactionFormTitle = document.querySelector("#transactionFormTitle");
  const cancelTransactionButton = document.querySelector(
    "#cancelTransactionButton",
  );

  // State
  let editingTransactionId = null;
  let allTransactions = [];

  // Transaction Form
  const toggleTransactionForm = () => {
    transactionFormTitle.textContent = "Neue Transaktion";
    editingTransactionId = null;
    transactionForm.reset();
    transactionForm.classList.toggle("d-none");
  };

  const cancelTransaction = () => {
    editingTransactionId = null;
    transactionForm.reset();
    transactionForm.classList.add("d-none");
  };

  const editTransaction = (transaction) => {
    transactionFormTitle.textContent = "Transaktion bearbeiten";
    editingTransactionId = transaction.id;
    transactionForm.elements.title.value = transaction.title;
    transactionForm.elements.amount.value = transaction.amount / 100;
    transactionForm.elements.type.value = transaction.type;
    transactionForm.elements.category.value = transaction.category;
    transactionForm.elements.date.value = transaction.date;
    transactionForm.classList.remove("d-none");
  };

  const saveTransaction = async (event) => {
    event.preventDefault();
    hideError();
    hideSuccess();
    const formData = new FormData(transactionForm);
    const transaction = {
      title: formData.get("title"),
      amount: Math.round(Number(formData.get("amount")) * 100),
      type: formData.get("type"),
      category: formData.get("category"),
      date: formData.get("date"),
    };
    let url = "/api/transactions";
    let method = "POST";

    if (editingTransactionId !== null) {
      url = `/api/transactions/${editingTransactionId}`;
      method = "PUT";
    }
    try {
      const result = await makeRequest(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transaction),
      });
      showSuccess(result.message);
      editingTransactionId = null;
      transactionForm.reset();
      transactionForm.classList.add("d-none");
      await loadTransactions();
    } catch (error) {
      console.log(error);
      showError(error.message);
    }
  };

  // Transaction Management
  const deleteTransaction = async (transactionId) => {
    hideError();
    hideSuccess();
    if (!(await confirmDelete("Transaktion wirklich löschen?"))) {
      return;
    }
    try {
      const result = await makeRequest(`/api/transactions/${transactionId}`, {
        method: "DELETE",
      });
      showSuccess(result.message);
      await loadTransactions();
    } catch (error) {
      console.error(error);
      showError(error.message);
    }
  };

  const loadTransactions = async () => {
    try {
      const result = await makeRequest("/api/transactions");

      allTransactions = result.data;
      filterTransactions();
      updateTransactionStats(allTransactions);
      renderExpenseChart(allTransactions);
    } catch (error) {
      console.error(error);
      showError(error.message);
    }
  };

  const loadSubscriptions = async () => {
    try {
      const result = await makeRequest("/api/subscriptions");
      updateSubscriptionCosts(result.data);
      renderUpcomingPayments(result.data);
    } catch (error) {
      console.error(error);
      showError(error.message);
    }
  };

  const filterTransactions = () => {
    const search = transactionSearch.value.toLowerCase().trim();
    const type = transactionTypeFilter.value;
    const sort = transactionSort.value;

    const filteredTransactions = allTransactions.filter((transaction) => {
      const matchesSearch =
        transaction.title.toLowerCase().includes(search) ||
        transaction.category.toLowerCase().includes(search);

      const matchesType = type === "all" || transaction.type === type;

      return matchesSearch && matchesType;
    });

    switch (sort) {
      case "dateDesc":
        filteredTransactions.sort(
          (a, b) => new Date(b.date) - new Date(a.date),
        );
        break;

      case "dateAsc":
        filteredTransactions.sort(
          (a, b) => new Date(a.date) - new Date(b.date),
        );
        break;

      case "amountAsc":
        filteredTransactions.sort((a, b) => a.amount - b.amount);
        break;

      case "amountDesc":
        filteredTransactions.sort((a, b) => b.amount - a.amount);
        break;
    }
    renderTransactions(
      filteredTransactions,
      editTransaction,
      deleteTransaction,
    );
  };

  // Event Listeners
  newTransactionButton.addEventListener("click", toggleTransactionForm);
  cancelTransactionButton.addEventListener("click", cancelTransaction);
  transactionForm.addEventListener("submit", saveTransaction);
  transactionSearch.addEventListener("input", filterTransactions);
  transactionTypeFilter.addEventListener("change", filterTransactions);
  transactionSort.addEventListener("change", filterTransactions);

  // Initialization
  loadTransactions();
  loadSubscriptions();
});
