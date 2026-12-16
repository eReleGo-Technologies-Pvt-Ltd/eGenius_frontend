// Same scrollbars as the Laravel dashboard: on Windows its theme (corporate-ui-dashboard.js) puts Perfect Scrollbar on the main panel
// and the sidebar. That gives thin overlay scrollbars that show on hover, instead of the browser's wide ones. Other systems keep the
// native scrollbars, exactly like Laravel. The library file is loaded here, so no page has to include a script tag for it.
import { pageUrl } from '../../core/config.js';

const SCROLL_TARGETS = ['.app-main', '.app-sidebar'];
const isWindows = navigator.platform.indexOf('Win') > -1;

function loadLibrary() {
  if (window.PerfectScrollbar) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = pageUrl('assets/vendor/js/perfect-scrollbar.min.js');
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// Content is built by script after load (menu, tables), so the scrollbar is recalculated when the content changes size.
function watch(element, scrollbar) {
  let timer = null;
  const update = () => { clearTimeout(timer); timer = setTimeout(() => scrollbar.update(), 50); };
  new MutationObserver(update).observe(element, { childList: true, subtree: true });
  window.addEventListener('resize', update);
}

if (isWindows) {
  loadLibrary()
    .then(() => {
      SCROLL_TARGETS.forEach((selector) => {
        const element = document.querySelector(selector);
        if (element) watch(element, new window.PerfectScrollbar(element));
      });
    })
    .catch(() => { /* the native scrollbars simply stay */ });
}
