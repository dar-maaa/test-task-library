const NO_COVER_SRC = '/assets/icons/no-cover.svg';
const HEART_FILLED_SRC = '/assets/icons/heart-filled.svg';

// Escape API text before putting it into innerHTML
function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function updateFavoritesMeta(metaElement, count) {
  const label = count === 1 ? '1 book saved' : `${count} books saved`;
  metaElement.textContent = label;
}

export function renderFavorites(container, favorites) {
  container.replaceChildren();

  if (!favorites.length) {
    const empty = document.createElement('p');
    empty.className = 'favorites__empty';
    empty.textContent = 'No favorites yet. Tap the heart on a book to save it.';
    container.appendChild(empty);
    return;
  }

  favorites.forEach((book) => {
    const item = document.createElement('article');
    item.className = 'favorite-item';
    item.dataset.bookId = book.id;

    const authors = book.authors?.length
      ? book.authors.join(', ')
      : 'Unknown author';
    const year = book.year ?? 'N/A';
    const coverSrc = book.coverUrl || NO_COVER_SRC;

    item.innerHTML = `
      <img
        class="favorite-item__cover"
        src="${coverSrc}"
        alt=""
        width="48"
        height="72"
        loading="lazy"
      />
      <div class="favorite-item__info">
        <h3 class="favorite-item__title">${escapeHtml(book.title)}</h3>
        <p class="favorite-item__author">${escapeHtml(authors)}</p>
        <p class="favorite-item__year">${escapeHtml(String(year))}</p>
      </div>
      <button
        type="button"
        class="favorite-item__remove"
        data-action="remove-favorite"
        aria-label="Remove from favorites"
        title="Remove from favorites"
      >
        <img src="${HEART_FILLED_SRC}" alt="" width="18" height="18" />
      </button>
    `;

    const coverImage = item.querySelector('.favorite-item__cover');
    coverImage.addEventListener('error', () => {
      coverImage.src = NO_COVER_SRC;
    });

    container.appendChild(item);
  });
}
