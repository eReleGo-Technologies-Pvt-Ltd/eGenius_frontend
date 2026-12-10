import { ApiError } from '../../core/errors.js';
import { serviceModulePermissionApi } from '../../data/configurations/serviceModulePermissionApi.js';

// The six columns of the Blade grid. `key` is the Blade's checkbox value / class prefix; `apiAction` is the name the Swagger uses
// (the Blade's "viewOwn" is the API's "view_own"; the Swagger also allows "import", which the Blade has no column for).
export const PERMISSION_ACTIONS = Object.freeze([
  { key: 'view', apiAction: 'view', label: 'View' },
  { key: 'viewOwn', apiAction: 'view_own', label: 'View Own' },
  { key: 'create', apiAction: 'create', label: 'Create' },
  { key: 'edit', apiAction: 'edit', label: 'Edit' },
  { key: 'delete', apiAction: 'delete', label: 'Delete' },
  { key: 'export', apiAction: 'export', label: 'Export' },
]);

// Swagger: ModuleActions.actions = any of view, view_own, create, edit, delete, export, import
const ALLOWED_API_ACTIONS = Object.freeze([...PERMISSION_ACTIONS.map(({ apiAction }) => apiAction), 'import']);

const REQUIRED_MESSAGE = 'This value is required.';          // parsley's default text, as in the Blade
const NO_MODULES_MESSAGE = 'There are no modules to save.';   // Swagger: SavePermissionsRequest.modules minItems 1
const ROLE_ID_MAX_LENGTH = 36;                                // Swagger: SavePermissionsRequest.roleId maxLength
const FIRST_PAGE_INDEX = 0;

// ----- Client-side list (the API list is not paged): search, sort and paging happen here, then feed createDataTable -----
const SORT_COLUMNS = ['roleName', 'modules'];
const SORT_DESCENDING = 'desc';
const compareText = (first, second) => String(first || '').localeCompare(String(second || ''), undefined, { sensitivity: 'base', numeric: true });

function matchesSearch(row, search) {
  const term = search.toLowerCase();
  return SORT_COLUMNS.some((column) => String(row[column] || '').toLowerCase().includes(term));
}

function sortRows(rows, sort) {
  if (!sort) return rows;
  const [column, direction] = sort.split(',');
  if (!SORT_COLUMNS.includes(column)) return rows;
  const factor = direction === SORT_DESCENDING ? -1 : 1;
  return [...rows].sort((first, second) => factor * compareText(first[column], second[column]));
}

let rowsRequest = null;                                       // the list is read once per page load, then searched / sorted / paged in memory
function loadRows() {
  if (!rowsRequest) {
    rowsRequest = serviceModulePermissionApi.list().then((rows) => rows || []);
    rowsRequest.catch(() => { rowsRequest = null; });          // a failed read can be retried
  }
  return rowsRequest;
}

function validateSave(roleId, modules) {
  if (!roleId || !String(roleId).trim()) throw new ApiError({ message: REQUIRED_MESSAGE, code: 'VALIDATION' });
  if (String(roleId).length > ROLE_ID_MAX_LENGTH) throw new ApiError({ message: 'The role is not valid.', code: 'VALIDATION' });
  if (!Array.isArray(modules) || modules.length === 0) throw new ApiError({ message: NO_MODULES_MESSAGE, code: 'VALIDATION' });
  modules.forEach(({ moduleId, actions = [] }) => {
    if (!moduleId) throw new ApiError({ message: 'A module is missing its id.', code: 'VALIDATION' });
    if (actions.some((action) => !ALLOWED_API_ACTIONS.includes(action))) throw new ApiError({ message: 'A permission is not valid.', code: 'VALIDATION' });
  });
}

export const serviceModulePermissionService = {
  // query = { page, size, search?, sort? ('roleName,asc') }; resolves { content, totalElements, totalPages } like the server-paged lists.
  async list({ page = FIRST_PAGE_INDEX, size, search = '', sort = null } = {}) {
    const rows = await loadRows();
    const found = search ? rows.filter((row) => matchesSearch(row, search)) : rows;
    const sorted = sortRows(found, sort);
    const start = page * size;
    return { content: sorted.slice(start, start + size), totalElements: sorted.length, totalPages: Math.ceil(sorted.length / size) };
  },

  // Add page: { roles: [{ id, label, displayName }], modules: ModuleNode[] }
  async loadForm() {
    const form = (await serviceModulePermissionApi.form()) || {};
    return { roles: form.roles || [], modules: form.modules || [] };
  },

  // Edit page: { role: { id, label, displayName }, modules: ModuleNode[] } with each module's `actions` for that role
  async loadRolePermissions(roleId) {
    const permissions = (await serviceModulePermissionApi.get(roleId)) || {};
    return { role: permissions.role || null, modules: permissions.modules || [] };
  },

  // modules = [{ moduleId, actions: [API action names] }]: every module of the grid, an empty list clears a module. Resolves { data, message }.
  save(roleId, modules) {
    validateSave(roleId, modules);
    return serviceModulePermissionApi.create({
      roleId: String(roleId).trim(),
      modules: modules.map(({ moduleId, actions }) => ({ moduleId, actions: actions || [] })),
    });
  },
};
