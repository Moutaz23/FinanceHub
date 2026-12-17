// hilfsfunktion für die td
const createCell = (content = "") => {
  const cell = document.createElement("td");
  cell.textContent = content;
  return cell;
};

const createBadge = (status) => {
  const statusBadge = document.createElement("span");

  statusBadge.textContent = status ? "Aktiv" : "Inaktiv";

  statusBadge.classList.add(
    "badge",
    status ? "bg-success" : "bg-secondary",
    "text-white",
  );
  return statusBadge;
};

const createButton = (text, buttonClass, callback) => {
  const button = document.createElement("button");
  button.textContent = text;
  button.classList.add("btn", buttonClass, "btn-sm", "mx-1");
  button.addEventListener("click", callback);
  return button;
};

const showError = (message) => {
  const errorDiv = document.querySelector("#errorOutput");
  errorDiv.textContent = message;
  errorDiv.classList.remove("d-none");
};

const hideError = () => {
  const errorDiv = document.querySelector("#errorOutput");
  errorDiv.textContent = "";
  errorDiv.classList.add("d-none");
};

const showSuccess = (message) => {
  const successDiv = document.querySelector("#successOutput");
  successDiv.textContent = message;
  successDiv.classList.remove("d-none");
};

const hideSuccess = () => {
  const successDiv = document.querySelector("#successOutput");
  successDiv.textContent = "";
  successDiv.classList.add("d-none");
};

const confirmDelete = async (message) => {
  const result = await Swal.fire({
    title: message,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Löschen",
    cancelButtonText: "Abbrechen",
    confirmButtonColor: "#dc3545",
  });
  return result.isConfirmed;
};

const createEmptyRow = (message, colSpan) => {
  const row = document.createElement("tr");
  const cell = createCell(message);

  cell.colSpan = colSpan;
  cell.classList.add("text-center", "text-warning", "py-4", "bg-warning-lt");

  row.appendChild(cell);

  return row;
};

export {
  createCell,
  createBadge,
  createButton,
  showError,
  hideError,
  showSuccess,
  hideSuccess,
  confirmDelete,
  createEmptyRow,
};
