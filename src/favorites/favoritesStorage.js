const STORAGE_KEY = 'the-library-favorites';

export function getFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Ignore broken JSON and start with an empty list
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function isFavorite(favorites, bookId) {
  return favorites.some((book) => book.id === bookId);
}

function addFavorite(favorites, book) {
  if (isFavorite(favorites, book.id)) {
    return favorites;
  }

  const next = [...favorites, book];
  saveFavorites(next);
  return next;
}

export function removeFavorite(favorites, bookId) {
  const next = favorites.filter((book) => book.id !== bookId);
  saveFavorites(next);
  return next;
}

export function toggleFavorite(favorites, book) {
  if (isFavorite(favorites, book.id)) {
    return removeFavorite(favorites, book.id);
  }

  return addFavorite(favorites, book);
}
