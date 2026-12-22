export function debounce(fn, delayMs) {
  let timerId = null;

  const debounced = (...args) => {
    // Restart the timer on every call, so the function runs after the pause
    if (timerId !== null) {
      clearTimeout(timerId);
    }

    timerId = setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delayMs);
  };

  // Cancel a pending call, for example when Search is clicked
  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}
