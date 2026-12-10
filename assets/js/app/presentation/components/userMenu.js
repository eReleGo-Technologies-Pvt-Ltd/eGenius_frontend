import { authService } from '../../business/auth/authService.js';
import { createAlert } from '../../core/notify.js';

const alertBox = createAlert('pageMessage');

function bind(name, text) {
  document.querySelectorAll(`[data-bind="${name}"]`).forEach((element) => { element.textContent = text; });
}

document.addEventListener('click', async (event) => {
  if (!event.target.closest('[data-action="logout"]')) return;
  event.preventDefault();
  window.location.replace(await authService.logout());
});

authService.getCurrentUser().then((currentUser) => {
  const username = (currentUser.account && currentUser.account.username) || '';
  bind('user-name', (currentUser.profile && currentUser.profile.name) || username);
  bind('user-username', username);
  bind('user-role', currentUser.role ? currentUser.role.label : '');
}).catch((error) => { if (error.status !== 401) alertBox.error(error.message); });
