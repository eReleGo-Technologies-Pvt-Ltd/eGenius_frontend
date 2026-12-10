// Inline alert (same markup/classes as the existing login page: <div id="loginMessage" class="alert" hidden>)
export function createAlert(elementId) {
  const element = document.getElementById(elementId);
  const show = (text, type) => {
    if (!element) return;
    element.textContent = text;                              // textContent only
    element.className = `alert ${type === 'success' ? 'alert-success' : 'alert-danger'}`;
    element.hidden = false;
  };
  return {
    success: (text) => show(text, 'success'),
    error: (text) => show(text, 'error'),
    clear: () => { if (element) { element.hidden = true; element.textContent = ''; } },
  };
}
