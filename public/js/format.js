// Formatting
const formatAmount = (amount) => {
  return (amount / 100).toLocaleString("de-DE", {
    style: "currency",
    currency: "EUR",
  });
};

const formatDate = (date) => {
  const dateObject = new Date(date);
  const day = dateObject.getDate();
  const month = dateObject.getMonth() + 1;
  const year = dateObject.getFullYear();
  return `${day}.${month}.${year}`;
};

export { formatAmount, formatDate };
