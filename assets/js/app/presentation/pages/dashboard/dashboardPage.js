import { dashboardService } from '../../../business/dashboard/dashboardService.js';
import { reportError } from '../../components/reportError.js';
import { showServiceDashboard } from './serviceDashboard.js';

// Dashboard (Blade: ETPLUsersAuthController::dashboard, route /etpl/dashboard).
// Role 'developer' -> the Developer Dashboard (text only, no request); every other role -> the service dashboard.
const content = document.getElementById('dashboardContent');

const templateOf = (templateId) => document.getElementById(templateId).content.cloneNode(true);

async function showDashboard() {
  try {
    const isDeveloper = await dashboardService.isDeveloper();
    content.replaceChildren(templateOf(isDeveloper ? 'developerDashboardTemplate' : 'serviceDashboardTemplate'));
    if (!isDeveloper) await showServiceDashboard(content);
  } catch (error) {
    reportError(error);
  }
}

showDashboard();
