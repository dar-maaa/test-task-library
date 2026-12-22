export function renderStatus(container, type) {
  container.className = 'status';

  // Messages from the assignment: Loading, empty query, nothing found, network error
  const messages = {
    idle: '',
    loading: 'Loading...',
    'empty-query': 'Enter a query',
    'short-query': 'Enter at least 3 characters',
    'empty-results': 'Nothing found',
    error: 'Network error',
    'filtered-empty': 'No books match this author filter',
  };

  const text = messages[type] || '';

  if (!text) {
    container.hidden = true;
    container.textContent = '';
    return;
  }

  container.hidden = false;
  container.classList.add(`status--${type}`);
  container.textContent = text;
}
