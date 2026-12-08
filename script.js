const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const clearButton = document.getElementById('clear-button');
const results = document.getElementById('results');
const status = document.getElementById('status');

let debounceTimer;
let currentResults = [];
let requestNumber = 0;

/* CUSTOM ANSWERS */

const customAnswers = {
  "ouran high school": {
    title: "Ouran High School",
    text: "Ouran High School, funded in 1944 in Argentina, specialized in Arts and IT."
  },

  "tomodachi": {
    title: "Tomodachi",
    text: "Click here to see Soomin's ",
    linkText: "tomodachis",
    linkUrl: "https://app.notion.com/p/cortisol-3bf13bc2724c807e8935ee1e725bd700",
    ending: "!"
  }
};

/* Normalize searches so capitalization doesn't matter */

function normalize(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

/* Clear results from inside the search box */

function clearResults() {
  results.replaceChildren();
  results.hidden = true;
  currentResults = [];
}

/* Display a custom answer inside the search bar */

function showCustomAnswer(answer) {
  results.replaceChildren();

  const title = document.createElement('div');
  title.className = 'result-title';
  title.textContent = answer.title;

  const text = document.createElement('p');
  text.className = 'result-text';

  if (answer.linkUrl) {
    text.appendChild(
      document.createTextNode(answer.text)
    );

    const link = document.createElement('a');
    link.className = 'result-link';
    link.href = answer.linkUrl;
    link.textContent = answer.linkText;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    text.appendChild(link);

    text.appendChild(
      document.createTextNode(answer.ending || '')
    );

  } else {
    text.textContent = answer.text;
  }

  results.appendChild(title);
  results.appendChild(text);

  results.hidden = false;

  setStatus('');
}

/* Status message */

function setStatus(message = '') {
  status.textContent = message;
}

/* Clean Wikipedia snippets */

function cleanSnippet(html) {
  const temporary = document.createElement('div');

  temporary.innerHTML = html || '';

  return temporary.textContent || temporary.innerText || '';
}

/* Search Wikipedia online for other topics */

async function searchOnline(query) {
  const thisRequest = ++requestNumber;

  setStatus('Searching…');

  const url =
    'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='
    + encodeURIComponent(query)
    + '&format=json&origin=*&srlimit=5';

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Search failed');
    }

    const data = await response.json();

    if (thisRequest !== requestNumber) {
      return;
    }

    const articles = (data.query?.search || []).map(item => ({
      title: item.title,
      snippet: cleanSnippet(item.snippet)
    }));

    currentResults = articles;

    results.replaceChildren();

    if (articles.length === 0) {
      results.hidden = true;

      setStatus('No results found.');

      return;
    }

    articles.forEach((article, index) => {
      const button = document.createElement('button');

      button.className = 'result-item';
      button.type = 'button';

      const title = document.createElement('strong');
      title.textContent = article.title;

      const description = document.createElement('small');
      description.textContent = article.snippet;

      button.appendChild(title);
      button.appendChild(description);

      button.addEventListener('click', () => {
        showWikipediaAnswer(index);
      });

      results.appendChild(button);
    });

    results.hidden = false;

    setStatus('Click a result to see its answer inside the bar.');

  } catch (error) {
    if (thisRequest === requestNumber) {
      clearResults();

      setStatus(
        'Could not connect. Check your internet connection.'
      );
    }
  }
}

/* Show a Wikipedia answer inside the search box */

async function showWikipediaAnswer(index) {
  const article = currentResults[index];

  if (!article) {
    return;
  }

  input.value = article.title;

  clearButton.hidden = false;

  results.replaceChildren();

  results.hidden = false;

  setStatus('Loading answer…');

  const encodedTitle = encodeURIComponent(
    article.title.replace(/ /g, '_')
  );

  const url =
    'https://en.wikipedia.org/api/rest_v1/page/summary/'
    + encodedTitle;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Summary unavailable');
    }

    const data = await response.json();

    showCustomAnswer({
      title: data.title || article.title,
      text: data.extract || article.snippet
    });

  } catch (error) {
    showCustomAnswer({
      title: article.title,
      text: article.snippet || 'No summary is available.'
    });
  }
}

/* Search as the user types */

function startSearch() {
  const query = normalize(input.value);

  clearTimeout(debounceTimer);

  clearResults();

  setStatus('');

  if (query.length < 2) {
    return;
  }

  /* Check custom answers first */

  if (customAnswers[query]) {
    showCustomAnswer(customAnswers[query]);

    return;
  }

  /* Otherwise search online */

  debounceTimer = setTimeout(() => {
    searchOnline(query);
  }, 300);
}

input.addEventListener('input', () => {
  clearButton.hidden = !input.value.trim();

  startSearch();
});

/* Enter key */

form.addEventListener('submit', event => {
  event.preventDefault();

  const query = normalize(input.value);

  clearTimeout(debounceTimer);

  /* Custom answer */

  if (customAnswers[query]) {
    showCustomAnswer(customAnswers[query]);

    return;
  }

  /* Online search */

  if (query.length >= 2) {
    searchOnline(query);
  }
});

/* Clear search */

clearButton.addEventListener('click', () => {
  input.value = '';

  clearButton.hidden = true;

  clearResults();

  setStatus('');

  input.focus();
});

/* Escape closes results */

input.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    clearResults();
    setStatus('');
  }
});
