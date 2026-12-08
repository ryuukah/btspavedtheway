const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const clearButton = document.getElementById('clear-button');

const suggestions = document.getElementById('suggestions');

const answer = document.getElementById('answer');
const answerTitle = document.getElementById('answer-title');
const answerText = document.getElementById('answer-text');
const answerLink = document.getElementById('answer-link');

const status = document.getElementById('status');

// Custom pages
const pageRoutes = {
  tomodachi: 'https://app.notion.com/p/3bf13bc2724c807e8935ee1e725bd700',

  reality: 'reality.html'
};

let debounceTimer;
let currentResults = [];
let requestNumber = 0;

function setStatus(message = '') {
  status.textContent = message;
}

function hideSuggestions() {
  suggestions.hidden = true;
  suggestions.replaceChildren();
  currentResults = [];
}

function cleanSnippet(html) {
  const temporary = document.createElement('div');

  temporary.innerHTML = html || '';

  return temporary.textContent || temporary.innerText || '';
}

// Display clickable search results inside the search bar.
function renderSuggestions(results) {
  currentResults = results;

  suggestions.replaceChildren();

  results.slice(0, 5).forEach((result, index) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'suggestion';
    button.setAttribute('role', 'option');

    const title = document.createElement('strong');
    title.textContent = result.title;

    const description = document.createElement('small');
    description.textContent = result.snippet || 'Search result';

    button.append(title, description);

    button.addEventListener('click', () => {
      chooseResult(index);
    });

    suggestions.appendChild(button);
  });

  suggestions.hidden = results.length === 0;
}

// Search Wikipedia online for real and fictional topics.
async function searchOnline(query) {
  const thisRequest = ++requestNumber;

  setStatus('Searching…');

  const url =
    'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='
    + encodeURIComponent(query)
    + '&format=json&origin=*&srlimit=6';

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Search failed');
    }

    const data = await response.json();

    if (thisRequest !== requestNumber) {
      return;
    }

    const results = (data.query?.search || []).map(item => ({
      title: item.title,
      snippet: cleanSnippet(item.snippet)
    }));

    // Add custom Notion/page results when the search matches them.
    const normalizedQuery = query.trim().toLowerCase();

    Object.keys(pageRoutes).forEach(key => {
      if (normalizedQuery === key) {
        results.unshift({
          title: key.charAt(0).toUpperCase() + key.slice(1),
          snippet: 'Click to open this page.'
        });
      }
    });

    renderSuggestions(results);

    if (results.length) {
      setStatus('Click a result to open it or show its answer.');
    } else {
      setStatus('No results found. Try another search.');
    }

  } catch (error) {
    if (thisRequest === requestNumber) {
      hideSuggestions();

      setStatus(
        'Search connection failed. Please check your internet connection.'
      );
    }
  }
}

// Open a custom page when its keyword is selected.
function goToMappedPage(query, resultTitle = '') {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedTitle = resultTitle.trim().toLowerCase();

  for (const [key, destination] of Object.entries(pageRoutes)) {

    if (
      normalizedQuery === key ||
      normalizedTitle === key ||
      normalizedQuery.includes(key)
    ) {
      window.location.href = destination;

      return true;
    }
  }

  return false;
}

// Display the answer inside the search bar.
async function chooseResult(index = 0) {
  const result = currentResults[index];

  if (!result) {
    return;
  }

  const typedQuery = input.value.trim();

  // Tomodachi and other custom keywords navigate to their pages.
  if (goToMappedPage(typedQuery, result.title)) {
    return;
  }

  input.value = result.title;

  clearButton.hidden = false;

  hideSuggestions();

  answer.hidden = true;

  setStatus('Loading answer…');

  const encodedTitle = encodeURIComponent(
    result.title.replace(/ /g, '_')
  );

  const summaryUrl =
    'https://en.wikipedia.org/api/rest_v1/page/summary/'
    + encodedTitle;

  try {
    const response = await fetch(summaryUrl);

    if (!response.ok) {
      throw new Error('Summary unavailable');
    }

    const data = await response.json();

    answerTitle.textContent = data.title || result.title;

    answerText.textContent =
      data.extract ||
      result.snippet ||
      'No summary is available.';

    answerLink.href =
      data.content_urls?.desktop?.page ||
      'https://en.wikipedia.org/wiki/' + encodedTitle;

    answer.hidden = false;

    setStatus('');

  } catch (error) {

    answerTitle.textContent = result.title;

    answerText.textContent =
      result.snippet ||
      'Open the article to read more.';

    answerLink.href =
      'https://en.wikipedia.org/wiki/' + encodedTitle;

    answer.hidden = false;

    setStatus('Showing the available search snippet.');
  }
}

// Handle typing.
function startSearch() {
  const query = input.value.trim();

  answer.hidden = true;

  setStatus('');

  if (query.length < 2) {
    hideSuggestions();
    return;
  }

  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(() => {
    searchOnline(query);
  }, 250);
}

input.addEventListener('input', () => {
  clearButton.hidden = !input.value.trim();

  startSearch();
});

// Press Enter to open custom pages or show the first answer.
form.addEventListener('submit', event => {
  event.preventDefault();

  clearTimeout(debounceTimer);

  const query = input.value.trim().toLowerCase();

  // Direct navigation for exact custom page keywords.
  if (pageRoutes[query]) {
    window.location.href = pageRoutes[query];

    return;
  }

  if (currentResults.length) {
    chooseResult(0);

  } else if (input.value.trim().length >= 2) {
    searchOnline(input.value.trim());
  }
});

// Keyboard controls.
input.addEventListener('keydown', event => {

  if (event.key === 'Escape') {
    hideSuggestions();
  }

  if (event.key === 'ArrowDown' && currentResults.length) {
    event.preventDefault();

    suggestions.querySelector('button')?.focus();
  }
});

// Clear the search bar.
clearButton.addEventListener('click', () => {

  input.value = '';

  clearButton.hidden = true;

  hideSuggestions();

  answer.hidden = true;

  setStatus('');

  input.focus();
});

// Close suggestions when clicking outside.
document.addEventListener('click', event => {

  if (!event.target.closest('.search-wrap')) {
    hideSuggestions();
  }
});
