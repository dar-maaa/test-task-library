const SEARCH_URL = 'https://openlibrary.org/search.json';
const COVER_URL = 'https://covers.openlibrary.org/b/id';
const SEARCH_FIELDS = 'key,title,author_name,first_publish_year,cover_i';
const DEFAULT_CACHE_KEY = 'the-library-default-books-v2';
const DEFAULT_SUBJECT = 'fiction';

const PAGE_SIZE = 10;
export const MIN_QUERY_LENGTH = 3;

function mapBook(doc) {
  const coverId = doc.cover_i ?? null;

  return {
    id: doc.key || `${doc.title}-${coverId ?? 'no-cover'}`,
    title: doc.title || 'Untitled',
    authors: Array.isArray(doc.author_name) ? doc.author_name : [],
    year: doc.first_publish_year ?? null,
    coverId,
    coverUrl: coverId ? `${COVER_URL}/${coverId}-M.jpg` : null,
  };
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timerId = setTimeout(resolve, ms);

    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timerId);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

export function readDefaultBooksCache() {
  try {
    const raw = localStorage.getItem(DEFAULT_CACHE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeDefaultBooksCache(books) {
  localStorage.setItem(DEFAULT_CACHE_KEY, JSON.stringify(books));
}

async function fetchSearchJson(url, signal) {
  let lastError;

  // Retry a few times if the API request fails
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal });

      // Open Library returns 422 when the query is too short
      if (response.status === 422) {
        throw new Error('Query too short');
      }

      if (!response.ok) {
        throw new Error('Network error');
      }

      return await response.json();
    } catch (error) {
      if (error?.name === 'AbortError' || error?.message === 'Query too short') {
        throw error;
      }

      lastError = error;

      if (attempt < 2) {
        await wait(400 * (attempt + 1), signal);
      }
    }
  }

  throw lastError ?? new Error('Network error');
}

export async function searchBooks(query, signal, limit = PAGE_SIZE) {
  const url =
    `${SEARCH_URL}?q=${encodeURIComponent(query)}` +
    `&limit=${limit}&fields=${SEARCH_FIELDS}`;
  const data = await fetchSearchJson(url, signal);
  const docs = Array.isArray(data.docs) ? data.docs : [];

  return docs.map(mapBook);
}

export async function fetchDefaultBooks(signal) {
  // One subject search fills the start catalogue without hardcoded titles
  const url =
    `${SEARCH_URL}?subject=${encodeURIComponent(DEFAULT_SUBJECT)}` +
    `&limit=${PAGE_SIZE}&fields=${SEARCH_FIELDS}`;
  const data = await fetchSearchJson(url, signal);
  const docs = Array.isArray(data.docs) ? data.docs : [];
  const books = docs.map(mapBook);

  if (books.length) {
    writeDefaultBooksCache(books);
  }

  return books;
}
