const NO_COVER_SRC = '/assets/icons/no-cover.svg';
const HEART_SRC = '/assets/icons/heart.svg';
const HEART_FILLED_SRC = '/assets/icons/heart-filled.svg';

function formatAuthors(authors) {
  if (!authors.length) return 'Unknown author';
  return authors.join(', ');
}

// Escape API text before putting it into innerHTML
function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createBookCard(book, favorited) {
  const card = document.createElement('article');
  card.className = 'book-card';
  card.dataset.bookId = book.id;

  const coverSrc = book.coverUrl || NO_COVER_SRC;
  const authors = formatAuthors(book.authors);
  const year = book.year ?? 'N/A';
  const heartSrc = favorited ? HEART_FILLED_SRC : HEART_SRC;
  const favoriteLabel = favorited
    ? 'Remove from favorites'
    : 'Add to favorites';

  card.innerHTML = `
    <div class="book-card__cover-wrap">
      <img
        class="book-card__cover"
        src="${coverSrc}"
        alt="Cover of ${escapeHtml(book.title)}"
        loading="lazy"
        width="160"
        height="240"
      />
      <button
        type="button"
        class="book-card__favorite ${favorited ? 'is-active' : ''}"
        data-action="toggle-favorite"
        aria-label="${favoriteLabel}"
        title="${favoriteLabel}"
      >
        <img src="${heartSrc}" alt="" width="18" height="18" />
      </button>
    </div>
    <div class="book-card__body">
      <h3 class="book-card__title">${escapeHtml(book.title)}</h3>
      <p class="book-card__author">${escapeHtml(authors)}</p>
      <p class="book-card__year">${escapeHtml(String(year))}</p>
    </div>
  `;

  const coverImage = card.querySelector('.book-card__cover');
  // If the cover URL fails, show the placeholder
  coverImage.addEventListener('error', () => {
    coverImage.src = NO_COVER_SRC;
  });

  return card;
}

export function renderBooks(container, books, favorites) {
  container.replaceChildren();

  const favoriteIds = new Set(favorites.map((book) => book.id));

  books.forEach((book) => {
    container.appendChild(createBookCard(book, favoriteIds.has(book.id)));
  });
}
