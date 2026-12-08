const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const mode = document.getElementById('search-mode');
const clearButton = document.getElementById('clear-button');
const suggestions = document.getElementById('suggestions');
const answer = document.getElementById('answer');
const answerTitle = document.getElementById('answer-title');
const answerText = document.getElementById('answer-text');
const answerLink = document.getElementById('answer-link');
const status = document.getElementById('status');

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

// Detect possible fictional topics using Wikipedia article snippets.
function isLikelyFictional(result) {
  const text = (result.title + ' ' + result.snippet).toLowerCase();

  const fictionHints = [
    'fictional',
    'fiction',
    'character',
    'anime',
    'manga',
    'novel',
    'comic book',
    'superhero',
    'supervillain',
    'video game character',
    'television series',
    'film character',
    'mythical',
    'imaginary',
    'fantasy',
    'story',
    'pokemon',
    'pokémon'
  ];

  return fictionHints.some(hint => text.includes(hint));
}

function renderSuggestions(results) {
  currentResults = results;
  suggestions.replaceChildren();

  results.slice(0, 6).forEach((result, index) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'suggestion';
    button.setAttribute('role', 'option');

    const title = document.createElement('strong');
    title.textContent = result.title;

    const description = document.createElement('small');
    description.textContent = result.snippet || 'Wikipedia article';

    button.append(title, description);

    button.addEventListener('click', () => {
      chooseResult(index);
    });

    suggestions.appendChild(button);
  });

  suggestions.hidden = results.length === 0;
}

async function searchWikipedia(query) {
  const thisRequest = ++requestNumber;

  setStatus('Searching…');

  const url =
    'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='
    + encodeURIComponent(query)
    + '&format=json&origin=*&srlimit=10';

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Search request failed');
    }

    const data = await response.json();

    if (thisRequest !== requestNumber) {
      return;
    }

    let results = (data.query?.search || []).map(item => ({
      title: item.title,
      snippet: cleanSnippet(item.snippet)
    }));

    // Search mode filtering.
    if (mode.value === 'fictional') {
      const filtered = results.filter(isLikelyFictional);

      // If the filter is too strict, retain Wikipedia matches.
      results = filtered.length ? filtered : results;
    } else if (mode.value === 'real') {
      results = results.filter(result => !isLikelyFictional(result));
    }

    renderSuggestions(results.slice(0, 6));

    if (results.length) {
      setStatus(
        'Select a result to show its answer in the search bar.'
      );
    } else {
      setStatus(
        'No results found. Try a different phrase or choose All topics.'
      );
    }

  } catch (error) {
    if (thisRequest === requestNumber) {
      hideSuggestions();

      setStatus(
        'Could not connect to Wikipedia. Check your internet connection and try again.'
      );
    }
  }
}

async function chooseResult(index = 0) {
  const result = currentResults[index];

  if (!result) {
    return;
  }

  // The selected topic is displayed directly in the search bar.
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
      'No summary is available for this topic.';

    answerLink.href =
      data.content_urls?.desktop?.page ||
      'https://en.wikipedia.org/wiki/' + encodedTitle;

    answer.hidden = false;

    setStatus('');

  } catch (error) {
    // Show the available search snippet if the summary API fails.
    answerTitle.textContent = result.title;

    answerText.textContent =
      result.snippet ||
      'Open the article to read more.';

    answerLink.href =
      'https://en.wikipedia.org/wiki/' + encodedTitle;

    answer.hidden = false;

    setStatus(
      'Showing the search snippet because the full summary could not be loaded.'
    );
  }
}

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
    searchWikipedia(query);
  }, 250);
}

input.addEventListener('input', () => {
  clearButton.hidden = !input.value.trim();

  startSearch();
});

// Re-search when the selected topic type changes.
mode.addEventListener('change', () => {
  if (input.value.trim().length >= 2) {
    searchWikipedia(input.value.trim());
  }
});

// Enter selects the first result.
form.addEventListener('submit', event => {
  event.preventDefault();

  clearTimeout(debounceTimer);

  if (currentResults.length) {
    chooseResult(0);
  } else if (input.value.trim().length >= 2) {
    searchWikipedia(input.value.trim());
  }
});

input.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    hideSuggestions();
  }

  if (event.key === 'ArrowDown' && currentResults.length) {
    event.preventDefault();

    suggestions.querySelector('button')?.focus();
  }
});

// Clear search.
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
