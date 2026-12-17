import { makeRequest } from "./js/api.js";
import {
  createCell,
  createBadge,
  createButton,
  showError,
  hideError,
  showSuccess,
  hideSuccess,
  createEmptyRow,
  confirmDelete,
} from "./js/dom.js";
import { formatAmount, formatDate } from "./js/format.js";
import { calculateSubscriptionStats } from "./js/subscriptionStats.js";

document.addEventListener("DOMContentLoaded", () => {
  const baseUrl = "/api/subscriptions";
  const subscriptionTableBody = document.querySelector(
    "#subscriptionTableBody",
  );
  const newSubscriptionButton = document.querySelector(
    "#newSubscriptionButton",
  );
  const subscriptionForm = document.querySelector("#subscriptionForm");
  let editingSubscriptionId = null;

  const monthlyCostsOutput = document.querySelector("#monthlyCostsOutput");
  const yearlyCostsOutput = document.querySelector("#yearlyCostsOutput");
  const activeSubscriptionsOutput = document.querySelector(
    "#activeSubscriptionsOutput",
  );
  const inactiveSubscriptionsOutput = document.querySelector(
    "#inactiveSubscriptionsOutput",
  );

  const subscriptionSearch = document.querySelector("#subscriptionSearch");

  const subscriptionStatusFilter = document.querySelector(
    "#subscriptionStatusFilter",
  );

  const subscriptionSort = document.querySelector("#subscriptionSort");

  const subscriptionFormTitle = document.querySelector(
    "#subscriptionFormTitle",
  );

  const cancelSubscriptionButton = document.querySelector(
    "#cancelSubscriptionButton",
  );

  let allSubscriptions = [];

  const toggleSubscriptionForm = () => {
    subscriptionFormTitle.textContent = "Neues Abonnement";
    editingSubscriptionId = null;
    subscriptionForm.reset();
    subscriptionForm.classList.toggle("d-none");
  };
  newSubscriptionButton.addEventListener("click", () => {
    toggleSubscriptionForm();
  });

  const cancelSubscription = () => {
    editingSubscriptionId = null;
    subscriptionForm.reset();
    subscriptionForm.classList.add("d-none");
  };

  const editSubscription = (subscription) => {
    subscriptionFormTitle.textContent = "Abonnement bearbeiten";
    editingSubscriptionId = subscription.id;
    subscriptionForm.elements.name.value = subscription.name;
    subscriptionForm.elements.category.value = subscription.category;
    subscriptionForm.elements.amount.value = subscription.amount / 100;
    subscriptionForm.elements.interval.value = subscription.interval;
    subscriptionForm.elements.nextPayment.value = subscription.nextPayment;
    subscriptionForm.elements.active.checked = subscription.active;
    subscriptionForm.classList.remove("d-none");
  };

  const deleteSubscription = async (subscriptionId) => {
    hideError();
    hideSuccess();
    if (!(await confirmDelete("Abonnement wirklich löschen?"))) {
      return;
    }
    try {
      const result = await makeRequest(`${baseUrl}/${subscriptionId}`, {
        method: "DELETE",
      });
      showSuccess(result.message);
      await loadSubscriptions();
    } catch (error) {
      console.error(error);
      showError(error.message);
    }
  };

  const updateSubscriptionStats = (subscriptions) => {
    const stats = calculateSubscriptionStats(subscriptions);

    yearlyCostsOutput.textContent = formatAmount(stats.yearlyCosts);
    monthlyCostsOutput.textContent = formatAmount(stats.monthlyCosts);
    activeSubscriptionsOutput.textContent = stats.activeCount;
    inactiveSubscriptionsOutput.textContent = stats.inactiveCount;
  };

  const filterSubscriptions = () => {
    const searchTerm = subscriptionSearch.value.toLowerCase().trim();
    const statusFilter = subscriptionStatusFilter.value;
    let filteredSubscriptions = allSubscriptions.filter((subscription) => {
      return (
        subscription.name.toLowerCase().includes(searchTerm) ||
        subscription.category.toLowerCase().includes(searchTerm)
      );
    });
    if (statusFilter === "active") {
      filteredSubscriptions = filteredSubscriptions.filter(
        (subscription) => subscription.active,
      );
    } else if (statusFilter === "inactive") {
      filteredSubscriptions = filteredSubscriptions.filter(
        (subscription) => !subscription.active,
      );
    }
    switch (subscriptionSort.value) {
      case "dateAsc":
        filteredSubscriptions.sort(
          (a, b) => new Date(a.nextPayment) - new Date(b.nextPayment),
        );
        break;
      case "nameAsc":
        filteredSubscriptions.sort((a, b) => {
          return a.name.localeCompare(b.name);
        });
        break;
      case "amountAsc":
        filteredSubscriptions.sort((a, b) => {
          return a.amount - b.amount;
        });
        break;
      case "amountDesc":
        filteredSubscriptions.sort((a, b) => {
          return b.amount - a.amount;
        });
        break;
    }

    renderSubscriptions(filteredSubscriptions);
  };

  const saveSubscription = async (event) => {
    event.preventDefault();
    hideError();
    hideSuccess();
    const formData = new FormData(subscriptionForm);
    const subscription = {
      name: formData.get("name"),
      amount: Math.round(Number(formData.get("amount")) * 100),
      category: formData.get("category"),
      interval: formData.get("interval"),
      nextPayment: formData.get("nextPayment"),
      active: formData.has("active"),
    };
    let url = "/api/subscriptions";
    let method = "POST";

    if (editingSubscriptionId !== null) {
      url = `/api/subscriptions/${editingSubscriptionId}`;
      method = "PUT";
    }
    try {
      const result = await makeRequest(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subscription),
      });
      showSuccess(result.message);
      editingSubscriptionId = null;
      subscriptionForm.reset();
      subscriptionForm.classList.add("d-none");
      await loadSubscriptions();
    } catch (error) {
      console.log(error);
      showError(error.message);
    }
  };

  const renderSubscriptions = (subscriptions) => {
    subscriptionTableBody.innerHTML = "";
    if (subscriptions.length === 0) {
      subscriptionTableBody.appendChild(
        createEmptyRow("Keine Abonnements gefunden.", 7),
      );
      return;
    }
    subscriptions.forEach((subscription) => {
      const subscriptionRow = document.createElement("tr");
      const nameCell = createCell(subscription.name);
      const categoryCell = createCell(subscription.category);
      const amountCell = createCell(formatAmount(subscription.amount));
      const intervalCell = createCell(
        subscription.interval === "monthly" ? "Monatlich" : "Jährlich",
      );
      const nextPaymentCell = createCell(formatDate(subscription.nextPayment));
      const statusCell = createCell();
      const statusBadge = createBadge(subscription.active);

      statusCell.appendChild(statusBadge);
      const editButton = createButton("Bearbeiten", "btn-primary", () => {
        editSubscription(subscription);
      });
      const deleteButton = createButton("Löschen", "btn-danger", () => {
        deleteSubscription(subscription.id);
      });
      const actionsCell = document.createElement("td");
      actionsCell.append(editButton, deleteButton);
      subscriptionRow.append(
        nameCell,
        categoryCell,
        amountCell,
        intervalCell,
        nextPaymentCell,
        statusCell,
        actionsCell,
      );

      subscriptionTableBody.append(subscriptionRow);
    });
  };

  const loadSubscriptions = async () => {
    try {
      const result = await makeRequest(baseUrl);

      allSubscriptions = result.data;
      filterSubscriptions();
      updateSubscriptionStats(allSubscriptions);
    } catch (error) {
      console.error(error);
      showError(error.message);
    }
  };

  loadSubscriptions();
  subscriptionForm.addEventListener("submit", saveSubscription);
  cancelSubscriptionButton.addEventListener("click", cancelSubscription);
  subscriptionSearch.addEventListener("input", filterSubscriptions);
  subscriptionStatusFilter.addEventListener("change", filterSubscriptions);
  subscriptionSort.addEventListener("change", filterSubscriptions);
});
