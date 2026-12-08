
const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const answer = document.getElementById('inline-answer');
const clearButton = document.getElementById('clear-button');
const results = document.getElementById('results');

let currentResults = [];
let requestNumber = 0;

/* CUSTOM ANSWERS */

const customAnswers = {
  "ouran high school": {
    text: "Ouran High School, funded in 1944 in Argentina, specialized in Arts and IT."
  },

  "tomodachi": {
    before: "Click here to see Soomin's ",
    linkText: "here",
    linkUrl: "https://app.notion.com/p/cortisol-3bf13bc2724c807e8935ee1e725bd700",
    after: " tomodachis!"
  }
};

/* NORMALIZE SEARCH */

function normalize(text) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

/* CLEAR RESULTS */

function clearResults() {
  results.replaceChildren();
  results.hidden = true;
  currentResults = [];
}

/* DISPLAY ANSWER INSIDE THE SEARCH BAR */

function showAnswer(data) {
  answer.replaceChildren();

  if (data.text) {
    answer.textContent = data.text;
  } else {
    answer.appendChild(
      document.createTextNode(data.before)
    );

    const link = document.createElement('a');

    link.href = data.linkUrl;
    link.textContent = data.linkText;

    // Navigate the whole page, not inside the Notion embed.
    link.target = "_top";

    link.appendChild(document.createTextNode(""));

    answer.appendChild(link);

    answer.appendChild(
      document.createTextNode(data.after || "")
    );
  }

  input.hidden = true;
  answer.hidden = false;

  clearButton.hidden = false;

  clearResults();
}

/* DISPLAY ONLINE SEARCH RESULTS INSIDE THE SAME BOX */

function showResults(articles) {
  currentResults = articles;

  results.replaceChildren();

  if (articles.length === 0) {
    const message = document.createElement('div');

    message.className = 'result-item';
    message.textContent = 'No results found. Try another search.';

    results.appendChild(message);

    results.hidden = false;
    return;
  }

  articles.forEach((article, index) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'result-item';

    const title = document.createElement('strong');
    title.textContent = article.title;

    const description = document.createElement('small');
    description.textContent = article.snippet;

    button.append(title, description);

    button.addEventListener('click', () => {
      showWikipediaAnswer(index);
    });

    results.appendChild(button);
  });

  results.hidden = false;
}

/* ONLINE SEARCH: WIKIPEDIA */

async function searchOnline(query) {
  const thisRequest = ++requestNumber;

  clearResults();

  const url =
    "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch="
    + encodeURIComponent(query)
    + "&format=json&origin=*&srlimit=5";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Search failed");
    }

    const data = await response.json();

    if (thisRequest !== requestNumber) {
      return;
    }

    const articles = (data.query?.search || []).map(item => ({
      title: item.title,
      snippet: item.snippet.replace(/<[^>]*>/g, "")
    }));

    showResults(articles);

  } catch (error) {
    if (thisRequest === requestNumber) {
      results.replaceChildren();

      const message = document.createElement('div');

      message.className = 'result-item';
      message.textContent =
        'Could not connect to Wikipedia. Check your internet connection.';

      results.appendChild(message);

      results.hidden = false;
    }
  }
}

/* GET ONLINE ARTICLE ANSWER */

async function showWikipediaAnswer(index) {
  const article = currentResults[index];

  if (!article) {
    return;
  }

  const encodedTitle = encodeURIComponent(
    article.title.replace(/ /g, "_")
  );

  const url =
    "https://en.wikipedia.org/api/rest_v1/page/summary/"
    + encodedTitle;

  clearResults();

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Summary unavailable");
    }

    const data = await response.json();

    showAnswer({
      text: data.extract || article.snippet
    });

  } catch (error) {
    showAnswer({
      text: article.snippet || "No summary is available."
    });
  }
}

/* SEARCH ONLY WHEN ENTER IS PRESSED */

form.addEventListener('submit', event => {
  event.preventDefault();

  const query = normalize(input.value);

  if (query.length < 2) {
    return;
  }

  // Custom answers appear only after Enter.

  if (customAnswers[query]) {
    showAnswer(customAnswers[query]);
    return;
  }

  // All other topics search online only after Enter.

  searchOnline(query);
});

/* CLEAR BUTTON */

clearButton.addEventListener('click', () => {
  requestNumber++;

  input.value = "";

  input.hidden = false;
  answer.hidden = true;

  answer.replaceChildren();

  clearResults();

  clearButton.hidden = true;

  input.focus();
});
