const makeRequest = async (url, options = {}) => {
  let response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new Error("Keine Verbindung zum Server möglich.");
  }

  let result;

  try {
    result = await response.json();
  } catch (error) {
    throw new Error("Ungültige Antwort vom Server.");
  }

  if (!response.ok) {
    throw new Error(result.message || "Ein Fehler ist aufgetreten");
  }

  return result;
};

export { makeRequest };
