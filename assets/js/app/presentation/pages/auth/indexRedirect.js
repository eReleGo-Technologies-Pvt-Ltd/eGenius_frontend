import { authService } from '../../../business/auth/authService.js';
import { CONFIG } from '../../../core/config.js';

// Entry point: logged-in users go to the dashboard, everyone else to the login page.
window.location.replace(authService.isAuthenticated() ? CONFIG.PAGES.HOME : CONFIG.PAGES.LOGIN);
