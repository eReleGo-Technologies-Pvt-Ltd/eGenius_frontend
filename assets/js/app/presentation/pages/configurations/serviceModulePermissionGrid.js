import { PERMISSION_ACTIONS } from '../../../business/configurations/serviceModulePermissionService.js';
import { createElement, h } from '../../components/dom.js';

// The accordion of the Blade's add / edit pages: one item per module, collapsed at the start, with a table of
// "Permissions" checkboxes (View, View Own, Create, Edit, Delete, Export). The header boxes select a whole column of the module.
// Rows = the module's sub modules, or the module itself when it has none. The markup, classes and ids are the Blade's.

const ACCORDION_ID = 'accordionExample';
const CHECKBOX_CLASS = 'form-check-input';
const MODULE_ID_FIELD = 'module[]';                         // the Blade's hidden input; checkbox names are action[<id>][]

// Actions the grid has no checkbox for (the Swagger's "import"): kept as loaded so saving does not remove them.
const preservedActionsByRow = new WeakMap();

const actionFieldName = (moduleId) => `action[${moduleId}][]`;

function buildCheckbox(className, attributes) {
  return h('div', 'form-check', {}, h('input', `${CHECKBOX_CLASS} ${className}`, { type: 'checkbox', ...attributes }));
}

function buildHeaderCell(action, module, onSelectAll) {
  const checkbox = h('input', `${CHECKBOX_CLASS} ${action.key}All`, { type: 'checkbox', value: module.moduleLabel || '' });
  checkbox.addEventListener('change', () => onSelectAll(action, checkbox.checked));
  return h('th', 'border-0 px-0', {},
    h('div', 'form-check', {}, checkbox, createElement('label', 'custom-control-label text-secondary font-weight-bold', action.label)));
}

function buildPermissionRow(node, module, { cellClass, isChecked, columnBoxes }) {
  const checkboxCells = PERMISSION_ACTIONS.map((action) => {
    const cell = h('td', 'border-0 px-0', {}, buildCheckbox(`${action.key}_${module.moduleLabel || ''}`,
      { name: actionFieldName(node.id), value: action.key, checked: isChecked(node, action) }));
    columnBoxes.get(action.key).push(cell.querySelector('input'));
    return cell;
  });
  const row = h('tr', '', {},
    h('td', cellClass, {}, h('input', '', { type: 'hidden', name: MODULE_ID_FIELD, value: node.id }), node.displayName || ''),
    checkboxCells);
  const knownApiActions = PERMISSION_ACTIONS.map(({ apiAction }) => apiAction);
  preservedActionsByRow.set(row, (node.actions || []).filter((action) => !knownApiActions.includes(action)));
  return row;
}

function buildModuleItem(module, index, isChecked) {
  const columnBoxes = new Map(PERMISSION_ACTIONS.map(({ key }) => [key, []]));
  const selectColumn = (action, checked) => columnBoxes.get(action.key).forEach((box) => { box.checked = checked; });
  const hasSubModules = Array.isArray(module.subModules) && module.subModules.length > 0;
  const rows = hasSubModules
    ? module.subModules.map((subModule) => buildPermissionRow(subModule, module, { cellClass: 'no-border px-0 font-body', isChecked, columnBoxes }))
    : [buildPermissionRow(module, module, { cellClass: 'border-0 px-0 font-body', isChecked, columnBoxes })];

  const headerRow = h('tr', '', {},
    createElement('th', 'border-0 px-0 align-middle text-secondary', 'Permissions'),
    PERMISSION_ACTIONS.map((action) => buildHeaderCell(action, module, selectColumn)));

  return h('div', 'accordion-item', {},
    h('h2', 'accordion-header', { id: `heading_${index}` },
      h('button', 'accordion-button', {
        type: 'button', 'data-bs-toggle': 'collapse', 'data-bs-target': `#collapse_${index}`, 'aria-expanded': 'true', 'aria-controls': `collapse_${index}`,
      }, module.displayName || '')),
    h('div', 'accordion-collapse collapse', { id: `collapse_${index}`, 'aria-labelledby': `heading_${index}`, 'data-bs-parent': `#${ACCORDION_ID}` },
      h('div', 'accordion-body', { id: module.displayName || '' },
        h('div', 'table-responsive', {},
          h('table', 'table', {}, h('thead', '', {}, headerRow), h('tbody', '', {}, rows))))));
}

// Fills the accordion element with one item per module. With `preselect` the boxes are checked from each module's `actions` (edit page).
export function renderPermissionGrid(accordion, modules, { preselect = false } = {}) {
  const isChecked = (node, action) => preselect && Array.isArray(node.actions) && node.actions.includes(action.apiAction);
  accordion.replaceChildren(...modules.map((module, index) => buildModuleItem(module, index, isChecked)));
}

// Every module row of the grid as [{ moduleId, actions }] with the API action names (an empty list when nothing is checked).
export function readPermissionGrid(accordion) {
  const apiActionByKey = new Map(PERMISSION_ACTIONS.map(({ key, apiAction }) => [key, apiAction]));
  return [...accordion.querySelectorAll('tbody tr')].map((row) => {
    const checkedKeys = new Set([...row.querySelectorAll('input[type="checkbox"]:checked')].map((box) => box.value));
    const gridActions = PERMISSION_ACTIONS.filter(({ key }) => checkedKeys.has(key)).map(({ apiAction }) => apiAction);
    return { moduleId: row.querySelector('input[type="hidden"]').value, actions: [...gridActions, ...(preservedActionsByRow.get(row) || [])] };
  });
}
