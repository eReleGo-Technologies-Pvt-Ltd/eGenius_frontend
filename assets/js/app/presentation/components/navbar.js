import { CONFIG, pageUrl } from '../../core/config.js';
import { mountContextSwitcher } from './contextSwitcher.js';
import { mountImpersonationBanner } from './impersonationBanner.js';
import { createElement, h } from './dom.js';

// Top navigation of the Laravel pages: breadcrumb + avatar menu.
// A page only needs:  <nav id="pageNavbar" data-page-title="Service Role"></nav>
// user-menu.js fills the data-bind="..." spans and handles the data-action="logout" link.
const mount = document.getElementById('pageNavbar');

function buildBreadcrumb(pageTitle) {
  return h('nav', '', { 'aria-label': 'breadcrumb' },
    h('ol', 'px-0 pt-1 pb-0 mb-1 bg-transparent breadcrumb me-sm-6 me-5 pb-4', {},
      h('li', 'text-sm breadcrumb-item', {},
        createElement('a', 'opacity-5 p-0 breadcrumb-text text-white', 'Dashboard')),
      h('li', 'text-sm breadcrumb-item breadcrumb-text text-white active', { 'aria-current': 'page' }, pageTitle)));
}

function buildMenuEntry(iconClass, label, attributes) {
  return h('li', '', {},
    h('a', 'dropdown-item border-radius-md', attributes,
      h('div', 'py-1 d-flex', {},
        h('div', 'my-auto me-2', {}, h('i', iconClass, { 'aria-hidden': 'true' })),
        h('div', 'd-flex flex-column justify-content-center', {},
          h('h6', 'mb-0 text-xs font-weight-normal', {}, createElement('span', '', label))))));
}

function buildAvatarMenu() {
  const userInfo = h('li', 'user-info-item', {},
    h('a', 'dropdown-item border-radius-md', { href: '#' },
      h('div', 'py-1 d-flex', {},
        h('div', 'd-flex flex-column justify-content-center', {},
          h('h6', 'mb-0 text-xs font-weight-normal', {},
            h('span', 'font-weight-bold d-block', { 'data-bind': 'user-name' }),
            h('span', 'fs-10', { 'data-bind': 'user-username' }))))));

  return h('ul', 'ps-3 navbar-nav justify-content-end', {},
    h('li', 'nav-item dropdown pe-2 d-flex align-items-center', {},
      h('a', 'p-0 nav-link', { href: '#', id: 'dropdownMenuButton', 'data-bs-toggle': 'dropdown', 'aria-expanded': 'false' },
        h('img', '', { src: pageUrl('assets/img/avatar-placeholder.png'), width: 30, height: 30, alt: 'Account' })),
      h('ul', 'dropdown-menu dropdown-menu-end me-sm-n4', { 'aria-labelledby': 'dropdownMenuButton' },
        userInfo,
        // TODO: the "Edit Profile" page is not built yet, so the entry stays disabled.
        buildMenuEntry('fa-solid fa-user-pen', 'Edit Profile', { class: 'dropdown-item border-radius-md disabled', href: '#', 'aria-disabled': 'true', title: 'Coming soon' }),
        buildMenuEntry('fa-solid fa-power-off', 'Sign Out', { href: CONFIG.PAGES.LOGIN, 'data-action': 'logout' }))));
}

if (mount) {
  mount.className = 'px-0 mx-5 rounded shadow-none z-index-2 navbar navbar-main navbar-expand-lg';
  mount.append(
    h('div', 'container px-2 py-1 min-w-100', {},
      buildBreadcrumb(mount.dataset.pageTitle || 'Page'),
      h('div', 'mt-sm-0 mt-2 me-md-0 me-sm-4 align-items-end d-flex', {}, h('ul', 'navbar-nav justify-content-end', {}, buildAvatarMenu()))));
  mount.querySelector('.breadcrumb-item a').href = CONFIG.PAGES.HOME;
  mountContextSwitcher(mount.querySelector('.container > div'));
  mountImpersonationBanner();
}
