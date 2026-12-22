import './styles/main.css';

import {
  fetchDefaultBooks,
  MIN_QUERY_LENGTH,
  readDefaultBooksCache,
  searchBooks,
} from './api/booksApi.js';
import {
  getFavorites,
  toggleFavorite,
  removeFavorite,
} from './favorites/favoritesStorage.js';
import { renderBooks } from './ui/renderBooks.js';
import {
  renderFavorites,
  updateFavoritesMeta,
} from './ui/renderFavorites.js';
import { renderStatus } from './ui/statusMessage.js';
import { debounce } from './utils/debounce.js';
import { initTheme, toggleTheme } from './utils/theme.js';

const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const authorFilterSelect = document.getElementById('author-filter');
const statusElement = document.getElementById('status');
const booksGrid = document.getElementById('books-grid');
const favoritesList = document.getElementById('favorites-list');
const favoritesMeta = document.getElementById('favorites-meta');
const themeToggle = document.getElementById('theme-toggle');

let currentBooks = [];
let favorites = getFavorites();
let activeRequest = null;
let lastRequestedQuery = '';

initTheme();
refreshFavoritesView();
loadDefaultBooks();

function getUniqueAuthors(books) {
  const authors = new Set();

  books.forEach((book) => {
    book.authors.forEach((author) => authors.add(author));
  });

  return [...authors].sort((a, b) => a.localeCompare(b));
}

function populateAuthorFilter(books) {
  const authors = getUniqueAuthors(books);

  authorFilterSelect.replaceChildren();

  const allOption = document.createElement('option');
  allOption.value = '';
  allOption.textContent = 'All authors';
  authorFilterSelect.appendChild(allOption);

  authors.forEach((author) => {
    const option = document.createElement('option');
    option.value = author;
    option.textContent = author;
    authorFilterSelect.appendChild(option);
  });

  // Reset to all authors after a new search so the list matches the new results
  authorFilterSelect.value = '';
  authorFilterSelect.disabled = authors.length === 0;
}

function filterByAuthor(books, authorName) {
  if (!authorName) return books;

  // The select stores the exact author name, so a strict match is enough
  return books.filter((book) => book.authors.includes(authorName));
}

function refreshFavoritesView() {
  renderFavorites(favoritesList, favorites);
  updateFavoritesMeta(favoritesMeta, favorites.length);

  // Keep heart icons on the cards in sync with the favorites list
  if (currentBooks.length) {
    renderFilteredBooks();
  }
}

function renderFilteredBooks() {
  const filtered = filterByAuthor(currentBooks, authorFilterSelect.value);

  renderBooks(booksGrid, filtered, favorites);

  if (!currentBooks.length) {
    return;
  }

  if (!filtered.length) {
    renderStatus(statusElement, 'filtered-empty');
    return;
  }

  renderStatus(statusElement, 'idle');
}

function startRequest(controller) {
  // Cancel the previous request if the user types or searches again
  if (activeRequest) {
    activeRequest.abort();
  }

  activeRequest = controller;
  currentBooks = [];
  booksGrid.replaceChildren();
  authorFilterSelect.disabled = true;
  renderStatus(statusElement, 'loading');
}

async function loadDefaultBooks() {
  const controller = new AbortController();
  const cachedBooks = readDefaultBooksCache();

  lastRequestedQuery = '';

  // Show the cached catalogue immediately while a fresh request is in flight
  if (cachedBooks.length) {
    if (activeRequest) {
      activeRequest.abort();
    }

    activeRequest = controller;
    currentBooks = cachedBooks;
    populateAuthorFilter(cachedBooks);
    renderFilteredBooks();
  } else {
    startRequest(controller);
  }

  try {
    const books = await fetchDefaultBooks(controller.signal);

    // Ignore this response if a newer search already started
    if (activeRequest !== controller) return;

    currentBooks = books;

    if (!books.length) {
      populateAuthorFilter([]);
      renderStatus(statusElement, 'empty-results');
      return;
    }

    populateAuthorFilter(books);
    renderFilteredBooks();
  } catch (error) {
    if (error?.name === 'AbortError') return;

    if (cachedBooks.length) {
      currentBooks = cachedBooks;
      populateAuthorFilter(cachedBooks);
      renderFilteredBooks();
      return;
    }

    currentBooks = [];
    booksGrid.replaceChildren();
    populateAuthorFilter([]);
    renderStatus(statusElement, 'error');
  } finally {
    if (activeRequest === controller) {
      activeRequest = null;
    }
  }
}

async function runSearch(rawQuery, options = {}) {
  const query = rawQuery.trim();
  const { force = false } = options;

  if (!query) {
    if (activeRequest) {
      activeRequest.abort();
      activeRequest = null;
    }

    currentBooks = [];
    lastRequestedQuery = '';
    booksGrid.replaceChildren();
    populateAuthorFilter([]);
    renderStatus(statusElement, 'empty-query');
    return;
  }

  // Open Library rejects queries shorter than 3 characters
  if (query.length < MIN_QUERY_LENGTH) {
    if (activeRequest) {
      activeRequest.abort();
      activeRequest = null;
    }

    currentBooks = [];
    lastRequestedQuery = '';
    booksGrid.replaceChildren();
    populateAuthorFilter([]);
    renderStatus(statusElement, 'short-query');
    return;
  }

  // Skip a repeated debounce call for the same query
  if (!force && query === lastRequestedQuery && currentBooks.length) {
    return;
  }

  const controller = new AbortController();
  startRequest(controller);

  lastRequestedQuery = query;

  try {
    const books = await searchBooks(query, controller.signal);

    if (activeRequest !== controller) return;

    currentBooks = books;

    if (!books.length) {
      populateAuthorFilter([]);
      renderStatus(statusElement, 'empty-results');
      return;
    }

    populateAuthorFilter(books);
    renderFilteredBooks();
  } catch (error) {
    if (error?.name === 'AbortError') return;

    currentBooks = [];
    lastRequestedQuery = '';
    booksGrid.replaceChildren();
    populateAuthorFilter([]);
    renderStatus(
      statusElement,
      error?.message === 'Query too short' ? 'short-query' : 'error',
    );
  } finally {
    if (activeRequest === controller) {
      activeRequest = null;
    }
  }
}

// Search after the user pauses typing
const debouncedSearch = debounce((value) => {
  runSearch(value);
}, 450);

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  // Run the search immediately when the Search button is clicked
  debouncedSearch.cancel();
  runSearch(searchInput.value, { force: true });
});

searchInput.addEventListener('input', () => {
  const query = searchInput.value.trim();

  // Clearing the field returns to the default catalogue
  if (!query) {
    debouncedSearch.cancel();
    loadDefaultBooks();
    return;
  }

  debouncedSearch(searchInput.value);
});

authorFilterSelect.addEventListener('change', () => {
  if (!currentBooks.length) return;
  renderFilteredBooks();
});

themeToggle.addEventListener('click', () => {
  toggleTheme();
});

// One listener for all book cards, because they are re-rendered often
booksGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="toggle-favorite"]');
  if (!button) return;

  const card = button.closest('.book-card');
  if (!card) return;

  const book = currentBooks.find((item) => item.id === card.dataset.bookId);
  if (!book) return;

  favorites = toggleFavorite(favorites, book);
  refreshFavoritesView();
});

favoritesList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="remove-favorite"]');
  if (!button) return;

  const item = button.closest('.favorite-item');
  if (!item) return;

  favorites = removeFavorite(favorites, item.dataset.bookId);
  refreshFavoritesView();
});
