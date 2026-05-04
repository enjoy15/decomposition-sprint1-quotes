const quoteElement = document.getElementById("quote");
const statusElement = document.getElementById("status");
const button = document.getElementById("newQuote");

async function loadQuote() {
  statusElement.textContent = "Loading...";

  try {
    const response = await fetch(`${window.BACKEND_URL}/`);
    const quote = await response.text();
    quoteElement.textContent = quote;
    statusElement.textContent = "";
  } catch (error) {
    statusElement.textContent = "Failed to load quote.";
    quoteElement.textContent = String(error);
  }
}

button.addEventListener("click", loadQuote);
loadQuote();