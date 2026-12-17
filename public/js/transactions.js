import { formatAmount, formatDate } from "./format.js";
import { createCell, createButton, createEmptyRow } from "./dom.js";

const createAmountCell = (transaction) => {
  const cell = createCell(formatAmount(transaction.amount));
  cell.classList.add("text-end");
  if (transaction.type === "income") {
    cell.textContent = "+" + cell.textContent;
    cell.classList.add("text-green");
  } else {
    cell.textContent = "-" + cell.textContent;
    cell.classList.add("text-red");
  }
  return cell;
};

const createActionsCell = (transaction, onEdit, onDelete) => {
  const cell = document.createElement("td");

  const editButton = createButton("Bearbeiten", "btn-primary", () => {
    onEdit(transaction);
  });

  const deleteButton = createButton("Löschen", "btn-danger", () => {
    onDelete(transaction.id);
  });

  cell.append(editButton, deleteButton);

  return cell;
};

const renderTransactions = (transactions, onEdit, onDelete) => {
  const transactionTableBody = document.querySelector("#transactionTableBody");
  transactionTableBody.innerHTML = "";
  if (transactions.length === 0) {
    transactionTableBody.appendChild(
      createEmptyRow("Keine Transaktionen gefunden.", 5),
    );
    return;
  }

  transactions.forEach((transaction) => {
    const transactionRow = document.createElement("tr");

    const dateCell = createCell(formatDate(transaction.date));
    const titleCell = createCell(transaction.title);
    const categoryCell = createCell(transaction.category);
    const amountCell = createAmountCell(transaction);
    const actionsCell = createActionsCell(transaction, onEdit, onDelete);

    transactionRow.append(
      dateCell,
      titleCell,
      categoryCell,
      amountCell,
      actionsCell,
    );

    transactionTableBody.appendChild(transactionRow);
  });
};

export { renderTransactions };
