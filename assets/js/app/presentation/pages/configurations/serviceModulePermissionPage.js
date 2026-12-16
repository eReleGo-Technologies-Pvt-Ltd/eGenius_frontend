import { serviceModulePermissionService } from '../../../business/configurations/serviceModulePermissionService.js';
import { pageUrl } from '../../../core/config.js';
import { createDataTable } from '../../components/dataTable.js';
import { createElement, h } from '../../components/dom.js';
import { iconLink } from '../../components/actionIcons.js';
import { reportError } from '../../components/reportError.js';

const CELL_CLASS = 'text-sm font-weight-normal';

function buildActionCell(item) {
  const cell = h('td', 'text-sm');
  // The list rows carry no `actions`, so the edit icon is always shown (the Blade's delete icon is commented out and the API has no delete).
  cell.appendChild(iconLink('', 'Edit', 'mdi-pencil', { href: pageUrl(`pages/configurations/edit-service-module-permission.html?id=${encodeURIComponent(item.roleId)}`) }));
  return cell;
}

const buildRow = (item, serialNumber) => h('tr', '', {},
  createElement('td', CELL_CLASS, String(serialNumber)),
  createElement('td', CELL_CLASS, item.roleName || ''),
  createElement('td', `${CELL_CLASS} text-wrap`, item.modules || ''),
  buildActionCell(item));

// Column widths of the Blade's DataTable (5% / 15% / 70% / 10%) live in assets/css/configurations/service-module-permission.css.
const permissionTable = createDataTable({
  mount: document.getElementById('permissionTable'),
  columns: [
    { label: 'S.N.', className: 'permission-col-number' },
    { label: 'Role', sortKey: 'roleName', value: (item) => item.roleName, className: 'permission-col-role' },
    { label: 'Module', sortKey: 'modules', value: (item) => item.modules, className: 'permission-col-module' },
    { label: 'Action', className: 'permission-col-action' },
  ],
  inMemory: true,                                   // the API documents no sort or search for this list: load it whole, sort and search here
  load: (query) => serviceModulePermissionService.list(query),
  renderRow: buildRow,
  searchPlaceholder: 'Role',
  emptyText: 'No data available in table',
  onError: reportError,
});

permissionTable.reload();
