import { organizationApi } from '../../data/organization/organizationApi.js';
import { authApi } from '../../data/auth/authApi.js';
import { instituteApi } from '../../data/organization/instituteApi.js';
import { ApiError } from '../../core/errors.js';

// Laravel route segment (?view=...) -> Swagger "view" of GET /v1/organizations/etpl. No view = ALL.
const VIEW_BY_NAME = Object.freeze({
  allOrganization: 'ALL_ORGANIZATIONS',
  allInstitution: 'ALL_INSTITUTIONS',
  activeInstitution: 'ACTIVE_INSTITUTIONS',
  inActiveOrganization: 'INACTIVE_INSTITUTIONS',
});
const DEFAULT_VIEW = 'ALL';
const MISSING_REDIRECT_MESSAGE = 'Login access is not available for this institution.';

// Card header text of each view (OrganizationController::index / indexDetails).
const HEADER_BY_NAME = Object.freeze({
  allOrganization: 'Organization List',
  allInstitution: 'Institution List',
  activeInstitution: 'Active Institution List',
  inActiveOrganization: 'Inactive Institution List',
});
const DEFAULT_HEADER = 'Organization/Institution List';

export const organizationListService = {
  isOrganizationOnly: (viewName) => viewName === 'allOrganization',
  headerOf: (viewName) => HEADER_BY_NAME[viewName] || DEFAULT_HEADER,

  // query = { page, size, search? } from the data table
  list: (viewName, query) => organizationApi.list({ view: VIEW_BY_NAME[viewName] || DEFAULT_VIEW, ...query }),

  // { organizations, institutions, activeInstitutions, inactiveInstitutions }
  counts: () => organizationApi.counts(),

  // Active / Inactive switch of an institution row; resolves { data: new status, message }.
  toggleStatus: (institutionId) => instituteApi.toggleStatus(institutionId),

  // Login Access: the one-time handoff; resolves the URL to send the browser to.
  async loginAccessUrl(institutionId) {
    const handoff = await authApi.impersonateHandoff(institutionId);
    if (!handoff || !handoff.redirectUrl) throw new ApiError({ message: MISSING_REDIRECT_MESSAGE, code: 'NO_REDIRECT' });
    return handoff.redirectUrl;
  },
};
