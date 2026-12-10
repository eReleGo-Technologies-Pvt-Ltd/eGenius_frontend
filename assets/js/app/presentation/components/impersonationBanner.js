import { authService } from '../../business/auth/authService.js';
import { h } from './dom.js';

// Bar at the top of every page while a central admin is "logged in as" an institution (task W6).
// "Return to admin" brings back the admin's own session kept by tokenStore.stashSession().
export async function mountImpersonationBanner() {
  if (!authService.isImpersonating()) return;
  let institutionName = '';
  try {
    const currentUser = await authService.getCurrentUser();
    institutionName = currentUser.institution ? currentUser.institution.name : '';
  } catch { /* the banner works without the name */ }

  const returnButton = h('button', 'btn btn-sm btn-light ms-3', { type: 'button' }, 'Return to admin');
  returnButton.addEventListener('click', async () => { window.location.assign(await authService.returnToAdmin()); });
  const text = institutionName ? `You are logged in as ${institutionName}.` : 'You are logged in as an institution.';
  const banner = h('div', 'impersonation-banner', { role: 'status' }, text, authService.canReturnToAdmin() ? returnButton : null);
  document.body.prepend(banner);
}
