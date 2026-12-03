export function setupInput(callbacks) {
  const handleKeyDown = (e) => {
    // Prevent default scrolling on space or enter
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
    }
    
    if (callbacks.onKeyDown) {
      callbacks.onKeyDown(e);
    }
  };

  window.addEventListener('keydown', handleKeyDown);

  // Return cleanup function to prevent listener leaks
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}
