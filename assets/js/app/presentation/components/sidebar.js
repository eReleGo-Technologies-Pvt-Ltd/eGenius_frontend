import { menuService } from '../../business/menuService.js';
import { CONFIG, pageUrl } from '../../core/config.js';
import { storage } from '../../core/storage.js';
import { createElement, h } from './dom.js';
import './scrollbars.js';

const BRAND_TITLE = 'Multitenant Egenius';
const SKELETON_ROWS = 8;

// Pages only contain <aside id="sidebar" class="app-sidebar is-loading"></aside>; the component builds everything inside it.
const sidebar = document.getElementById('sidebar');

function buildShell() {
  const roleBadge = createElement('span', 'app-role-badge', ' ');   // non-breaking space keeps the badge height while loading
  const skeleton = h('li', 'app-menu-skeleton', { 'aria-hidden': 'true' },
    Array.from({ length: SKELETON_ROWS }, () => createElement('span', 'app-skeleton-row')));
  const status = h('li', 'app-menu-status', { hidden: true });
  const menuList = h('ul', 'app-menu', {}, h('li', 'app-role', {}, roleBadge), skeleton, status);

  sidebar.append(
    h('div', 'app-sidebar-header', {},
      h('a', 'app-brand', { href: '#' },
        h('img', 'app-brand-img', { src: pageUrl('assets/img/egenius_logo.png'), alt: '' }),
        createElement('span', 'app-brand-title', BRAND_TITLE))),
    h('div', 'app-sidebar-body', {}, menuList),
  );
  return { roleBadge, menuList, status };
}

const { roleBadge, menuList, status } = buildShell();

function setStatus(text) {
  sidebar.classList.remove('is-loading');
  status.textContent = text;
  status.hidden = !text;
}

// API icons are a mix of Google Material Icons ("school") and Material Design Icons ("credit-card"); hyphen tells them apart.
const isIconName = (name) => /^[A-Za-z0-9_-]+$/.test(name);
function buildIconBox(icon) {
  const box = createElement('span', 'app-menu-icon');
  const name = String(icon || '').trim();
  if (name.includes('-') && isIconName(name)) box.appendChild(createElement('i', `mdi mdi-${name.replace(/^mdi-/, '')}`));
  else if (isIconName(name)) box.appendChild(createElement('i', 'material-icons', name));
  return box;
}

// Only same-site page names or http(s) are allowed as links
const safeHref = (href) => (typeof href === 'string' && /^(https?:\/\/|[A-Za-z0-9_\-./]+\.html)/i.test(href) ? href : null);

function buildLink(item, withIcon) {
  const anchor = h('a', 'app-menu-link', { title: item.name });
  const href = safeHref(item.href);
  if (href) anchor.href = href;
  else { anchor.classList.add('is-disabled'); anchor.setAttribute('aria-disabled', 'true'); anchor.title = 'Coming soon'; }
  if (withIcon) anchor.appendChild(buildIconBox(item.icon));
  anchor.appendChild(createElement('span', 'app-menu-text', item.name));
  return anchor;
}

function buildMenuItem(item) {
  const listItem = createElement('li', 'app-menu-item');
  if (!item.children.length) {
    listItem.appendChild(buildLink(item, true));
    return listItem;
  }
  const summary = h('summary', 'app-menu-link', {}, buildIconBox(item.icon), createElement('span', 'app-menu-text', item.name));
  const subList = createElement('ul', 'app-submenu');
  item.children.forEach((child) => subList.appendChild(h('li', 'app-menu-item', {}, buildLink(child, false))));
  listItem.appendChild(h('details', 'app-menu-group', {}, summary, subList));
  return listItem;
}

// ----- Render without a flash on F5 -----
// The sidebar is built by script, so on every reload it used to start empty (skeleton) until whoami + the menu came back.
// The last menu is kept in sessionStorage for this tab and drawn at once; the fresh one is fetched in the background and
// redrawn only when it differs. The cache is used only for the same user / institution / role it was saved for.
const MENU_CACHE_KEY = 'egenius.menu';
let renderedItems = [];

function cacheSignature() {
  try {
    const user = JSON.parse(storage.get('sessionStorage', CONFIG.USER_KEY) || 'null');
    if (!user) return null;
    return [CONFIG.MENU_SOURCE, user.profile && user.profile.id, user.institution && user.institution.id, user.role && (user.role.id || user.role.label)].join('|');
  } catch { return null; }
}

function readCachedMenu() {
  const signature = cacheSignature();
  if (!signature) return null;
  try {
    const cached = JSON.parse(storage.get('sessionStorage', MENU_CACHE_KEY) || 'null');
    return cached && cached.signature === signature ? cached : null;
  } catch { return null; }
}

function render({ roleLabel, items }) {
  renderedItems.forEach((node) => node.remove());
  roleBadge.textContent = roleLabel;
  if (!items.length) return setStatus('No menu items for this user.');
  setStatus('');
  renderedItems = items.map(buildMenuItem);
  menuList.append(...renderedItems);
}

const cachedMenu = readCachedMenu();
if (cachedMenu) render(cachedMenu);

menuService.loadSidebar()
  .then((fresh) => {
    const signature = cacheSignature();
    if (signature) storage.set('sessionStorage', MENU_CACHE_KEY, JSON.stringify({ signature, roleLabel: fresh.roleLabel, items: fresh.items }));
    const unchanged = cachedMenu && JSON.stringify(cachedMenu.items) === JSON.stringify(fresh.items) && cachedMenu.roleLabel === fresh.roleLabel;
    if (!unchanged) render(fresh);
  })
  .catch((error) => {
    if (error && error.status === 401) return;     // interceptor is already redirecting to login
    if (cachedMenu) return;                        // keep showing the saved menu when the refresh fails
    setStatus(`Could not load the menu: ${error && error.message ? error.message : 'network error'}`);
  });
