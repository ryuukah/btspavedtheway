const input = document.getElementById('search-input');
const answer = document.getElementById('inline-answer');
const clearButton = document.getElementById('clear-button');
const results = document.getElementById('results');
const searchBox = document.getElementById('search-box');

let debounceTimer;
let currentResults = [];
let requestNumber = 0;

/* CUSTOM ANSWERS */

const customAnswers = {
  "ouran high school": {
    text: "Ouran High School, funded in 1944 in Argentina, specialized in Arts and IT."
  },

  "tomodachi": {
    before: "Click here to see Soomin's ",
    linkText: "tomodachis",
    linkUrl: "https://app.notion.com/p/cortisol-3bf13bc2724c807e8935ee1e725bd700",
    after: "!"
  }
};

/* NORMALIZE SEARCH */

function normalize(text) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

/* DISPLAY ANSWER IN THE SAME SEARCH BAR */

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

    link.target = "_self";

    answer.appendChild(link);

    answer.appendChild(
      document.createTextNode(data.after)
    );
  }

  input.hidden = true;
  answer.hidden = false;

  clearButton.hidden = false;

  results.hidden = true;
  results.replaceChildren();
}

/* RETURN TO SEARCH INPUT */

function resetSearch() {
  input.value = "";

  input.hidden = false;
  answer.hidden = true;

  answer.replaceChildren();

  results.hidden = true;
  results.replaceChildren();

  clearButton.hidden = true;

  currentResults = [];

  input.focus();
}

/* SEARCH ONLINE */

async function searchOnline(query) {
  const thisRequest = ++requestNumber;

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

    if (thisRequest !== requestNumber) return;

    currentResults = (data.query?.search || []).map(item => ({
      title: item.title,
      snippet: item.snippet.replace(/<[^>]*>/g, "")
    }));

    results.replaceChildren();

    if (!currentResults.length) {
      results.hidden = true;
      return;
    }

    currentResults.forEach((item, index) => {
      const button = document.createElement("button");

      button.className = "result-item";
      button.type = "button";

      const title = document.createElement("strong");
      title.textContent = item.title;

      const description = document.createElement("small");
      description.textContent = item.snippet;

      button.append(title, description);

      button.addEventListener("click", () => {
        showWikipediaAnswer(index);
      });

      results.appendChild(button);
    });

    results.hidden = false;

  } catch (error) {
    results.hidden = true;
  }
}

/* SHOW ONLINE ANSWER INSIDE THE SEARCH BAR */

async function showWikipediaAnswer(index) {
  const item = currentResults[index];

  if (!item) return;

  const encodedTitle = encodeURIComponent(
    item.title.replace(/ /g, "_")
  );

  const url =
    "https://en.wikipedia.org/api/rest_v1/page/summary/"
    + encodedTitle;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Summary unavailable");
    }

    const data = await response.json();

    showAnswer({
      text: data.extract || item.snippet
    });

  } catch (error) {
    showAnswer({
      text: item.snippet
    });
  }
}

/* INPUT HANDLER */

input.addEventListener("input", () => {
  clearButton.hidden = !input.value.trim();

  clearTimeout(debounceTimer);

  results.hidden = true;
  results.replaceChildren();

  const query = normalize(input.value);

  answer.hidden = true;

  input.hidden = false;

  if (query.length < 2) {
    return;
  }

  /* CUSTOM ANSWERS FIRST */

  if (customAnswers[query]) {
    showAnswer(customAnswers[query]);
    return;
  }

  /* OTHERWISE SEARCH ONLINE */

  debounceTimer = setTimeout(() => {
    searchOnline(query);
  }, 350);
});

/* ENTER KEY */

input.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();

    const query = normalize(input.value);

    if (customAnswers[query]) {
      showAnswer(customAnswers[query]);
    } else if (currentResults.length) {
      showWikipediaAnswer(0);
    } else if (query.length >= 2) {
      searchOnline(query);
    }
  }
});

/* CLEAR BUTTON */

clearButton.addEventListener("click", resetSearch);
