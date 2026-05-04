import express from "express";

const app = express();
const port = 3000;

const quotes = [
  {
    quote: "Either write something worth reading or do something worth writing.",
    author: "Benjamin Franklin",
  },
  {
    quote: "I should have been more kind.",
    author: "Clive James",
  },
];

function pickRandomQuote() {
  const index = Math.floor(Math.random() * quotes.length);
  return quotes[index];
}

app.get("/frontend", (req, res) => {
  res.send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Quote Generator</title>
    <style>
      body {
        font-family: system-ui, sans-serif;
        max-width: 40rem;
        margin: 3rem auto;
        padding: 0 1rem;
        line-height: 1.5;
      }

      button {
        padding: 0.75rem 1rem;
        font-size: 1rem;
        cursor: pointer;
      }

      #quote {
        margin-top: 1.5rem;
        font-size: 1.5rem;
      }

      #status {
        margin-top: 1rem;
        color: #555;
      }
    </style>
  </head>
  <body>
    <h1>Quote Generator</h1>
    <p>This frontend fetches quotes from the backend at <code>/</code>.</p>
    <button id="newQuote">New quote</button>
    <div id="quote">Click the button to fetch a quote.</div>
    <div id="status"></div>

    <script>
      const quoteElement = document.getElementById("quote");
      const statusElement = document.getElementById("status");
      const button = document.getElementById("newQuote");

      async function loadQuote() {
        statusElement.textContent = "Loading...";
        try {
          const response = await fetch("/");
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
    </script>
  </body>
</html>`);
});

app.get("/", (req, res) => {
  console.error("Received a request for a quote");
  const quote = pickRandomQuote();
  res.send(`\"${quote.quote}\" -${quote.author}`);
});

app.post("/", (req, res) => {
  const bodyBytes = [];
  req.on("data", chunk => bodyBytes.push(...chunk));
  req.on("end", () => {
    const bodyString = String.fromCharCode(...bodyBytes);
    let body;
    try {
      body = JSON.parse(bodyString);
    } catch (error) {
      console.error(`Failed to parse body ${bodyString} as JSON: ${error}`);
      res.status(400).send("Expected body to be JSON.");
      return;
    }
    if (typeof body != "object" || !("quote" in body) || !("author" in body)) {
      console.error(`Failed to extract quote and author from post body: ${bodyString}`);
      res.status(400).send("Expected body to be a JSON object containing keys quote and author.");
      return;
    }
    quotes.push({
      quote: body.quote,
      author: body.author,
    });
    res.send("ok");
  });
});

app.listen(port, () => {
  console.error(`Quote server listening on port ${port}`);
});
