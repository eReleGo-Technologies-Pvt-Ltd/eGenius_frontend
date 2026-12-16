import { allowOnlyLetters, clearInvalidOnInput, resetForm, setBusy, validateRequired } from '../../core/formUtils.js';
import { createDataTable } from './dataTable.js';
import { createElement, h } from './dom.js';
import { createRepeater } from './repeater.js';
import { fillSelectOptions } from './selectOptions.js';
import { enableTooltip, enhanceDatePickers, enhanceSelectPickers } from './formPlugins.js';
import { popup } from './popup.js';
import { CONFLICT_STATUS, reportError } from './reportError.js';
import { formatDisplayDate } from '../../core/dateUtils.js';
import { capitalizeWords } from '../../core/textUtils.js';

// What the Blade's JavaScript changes in the selects of a row it adds (compared with the first row, which is plain HTML):
const ADDED_ROW_SELECT_CLASS = 'select-required';    // class of the selects
const ACTIVE_STATUS = 'ACTIVE';
const STATUS_SWITCH_CLASS = 'change_status';

// Page logic shared by the simple masters (Religion, Roles, Subjects, Academic years, ...).
// The HTML of each page has the fixed ids used below (copy pages/religion.html).
//   initMasterPage({ service, noun: 'Religion', fields: [{ name: 'name', label: 'Religion', capitalize: true }] })
// Field kinds: text (default), date, choice (fixed <select> options in the HTML), select (<select> filled from service.loadOptions(name)).
// A select field may set errorSuffix: true: its error container in added rows gets the row number (roleLabelsError2), like the Blade.
// Optional: columns ([{ label, sortKey?, text(item), capitalize? }] when the list differs from the fields), editFields (when the edit panel has
// fewer fields than the add form), canEdit(item) (extra rule for showing the edit icon), noActionText (badge shown instead of the icon when canEdit is false).
// A field may set inputName when the HTML name differs from the API name (board_university[] for boardUniversity), editInputName when the edit
// panel uses another name (label[] in the add rows, label in the edit panel) and addedRowTitle (the Blade's JavaScript gives the select of an added row another title).
// A column may set node(item) (returns the element shown in the cell, e.g. a badge) instead of text(item).
// Page differences: no #masterRowTemplate = the add form is a single form (no + / x buttons); no #editForm = no edit panel;
// columnWidths: percentages of the S.N., data and Action columns (the Blade's DataTables "columns" widths).
// inMemory: true loads every row once and searches, sorts and pages in the browser, like the Blade's DataTables (for a small list whose
// columns the API cannot all sort); deletable: true adds the Blade's delete icon (confirm, DELETE, server message); keepRowIds: true keeps the input ids of the first row in added rows
// (the Blade's JavaScript does); idInputName: name of the hidden id input of the edit form (default id);
// editValues(item): values of the edit form by input name, over the defaults (item[field]); deleteClass: class of the delete link (the Blade's own, default 'ms-2 delete').
// statusSwitch: { title, confirmText, confirmButton, successText, actions } adds the Blade's Active / Inactive switch after the icons (shown when the row has no
// actions list or its list holds one of `actions`); service.toggleStatus(id) must resolve { data: 'ACTIVE' | 'INACTIVE', message }.
export function initMasterPage({
  service, noun, fields, columns = null, editFields = fields, canEdit = () => true, noActionText = '',
  deletable = false, keepRowIds = false, idInputName = 'id', editValues = () => ({}), deleteClass = 'ms-2 delete', statusSwitch = null,
  inMemory = false, columnWidths = null,
}) {
  const addForm = document.getElementById('masterForm');
  const repeater = document.getElementById('repeater');
  const rowTemplate = document.getElementById('masterRowTemplate');
  const editForm = document.getElementById('editForm');
  const editPanel = editForm ? window.bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('editOffcanvas')) : null;
  const inputNameOf = ({ name, inputName }) => inputName || name;
  const editInputNameOf = (field) => field.editInputName || inputNameOf(field);
  const readValues = (container, fieldList, nameOf = inputNameOf) => Object.fromEntries(fieldList.map((field) => [field.name, container.querySelector(`[name="${nameOf(field)}"]`).value]));
  const saveButton = document.getElementById('saveButton');
  const updateButton = document.getElementById('updateButton');
  const tableMount = document.getElementById('masterTable');

  // ----- Dropdowns filled from the API (the Blade fills them on the server) -----
  const optionsByInput = {};

  function populateSelects(container) {
    container.querySelectorAll('select').forEach((select) => {
      if (optionsByInput[select.name]) fillSelectOptions(select, optionsByInput[select.name]);
    });
    enhanceSelectPickers(container);
  }

  const optionsReady = Promise.all(fields.filter((field) => field.kind === 'select').map(async (field) => {
    const options = await service.loadOptions(field.name);
    optionsByInput[inputNameOf(field)] = options;
    optionsByInput[editInputNameOf(field)] = options;
    populateSelects(addForm);
    if (editForm) populateSelects(editForm);
  })).catch(reportError);

  // ----- Add form: one or more rows (the markup of a row is the same as the Blade's, including what its JavaScript changes) -----
  function decorateSelects(row, count) {
    row.querySelectorAll('select').forEach((select) => {
      const field = fields.find((candidate) => inputNameOf(candidate) === select.name);
      select.classList.add(ADDED_ROW_SELECT_CLASS);
      if (field && field.addedRowTitle) select.title = field.addedRowTitle;
      select.dataset.header = select.title;
      const errorBox = select.nextElementSibling;
      if (field && field.errorSuffix && errorBox) {
        select.dataset.parsleyErrorsContainer = `.${errorBox.className}${count}`;
        errorBox.className += count;
      }
    });
  }

  function prepareRow(row, { count, isAddedRow }) {
    if (isAddedRow) decorateSelects(row, count);
    if (!keepRowIds) {
      row.querySelectorAll('input, select').forEach((control) => {
        control.id = `${control.name}-${count}`;
        const label = control.nextElementSibling;
        if (label && label.tagName === 'LABEL') label.htmlFor = control.id;   // floating label points at its own input
      });
    }
    populateSelects(row);
    enhanceDatePickers(row);
  }

  // One form without rows: the same calls, a single set of values.
  const addRows = rowTemplate
    ? createRepeater({ container: repeater, template: rowTemplate, onRowAdded: prepareRow })
    : { reset: () => { resetForm(addForm); enhanceSelectPickers(addForm); }, rows: () => [addForm] };
  const readRows = () => addRows.rows().map((row) => readValues(row, fields));

  // One call for all rows (result.message): the server's text. One row: its own server text. Several calls: one summary.
  function addedMessage({ created, messages, message }) {
    if (message) return message;
    if (created > 1) return `${created} ${noun} entries added successfully.`;
    return messages[0] || `${noun} added successfully.`;
  }

  function summarize({ created, failed }, rowCount) {
    const problems = failed.map((item) => (item.row && rowCount > 1 ? `Row ${item.row}: ${item.message}` : item.message)).join(' ');
    return created ? `${created} ${noun} entries added. ${problems}`.trim() : problems;
  }

  addForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validateRequired(addForm)) return;
    setBusy(saveButton, true, 'Submitting...');
    let result;
    const rowValues = readRows();
    try {
      result = await service.createMany(rowValues);
    } finally {
      setBusy(saveButton, false);                 // release the button now: the popup below waits for the user to press OK
    }
    if (result.created) { addRows.reset(); table.goToFirstPage(); }
    if (!result.failed.length) {
      await popup.success(addedMessage(result));
    } else {
      const onlyConflicts = result.failed.every((item) => item.status === CONFLICT_STATUS);   // "already exists" is a warning, as in the Blade
      await (result.created || onlyConflicts ? popup.warning : popup.error)(summarize(result, rowValues.length));
    }
  });

  // ----- List -----
  const canDo = (item, actions) => !Array.isArray(item.actions) || actions.some((action) => item.actions.includes(action));

  function buildStatusSwitch(item) {
    const isActive = item.status === ACTIVE_STATUS;
    const switchId = `tableSwitchCheckDefault-${item.id}`;
    const link = h('a', 'form-check form-switch', { 'data-bs-toggle': 'tooltip', 'data-bs-placement': 'top', title: statusSwitch.title },
      h('input', `form-check-input ${STATUS_SWITCH_CLASS}${isActive ? ' checked' : ''}`, { type: 'checkbox', id: switchId, 'data-id': item.id, checked: isActive }),
      h('label', 'form-check-label', { for: switchId }));
    enableTooltip(link);
    return link;
  }

  function buildActionCell(item) {
    const cell = h('td', 'text-sm text-center');
    // Swagger: each row carries the actions the user may perform; when the list is absent, allow edit.
    const isEditAllowed = editForm && (!Array.isArray(item.actions) || item.actions.includes('edit'));
    if (isEditAllowed && canEdit(item)) {
      cell.appendChild(h('a', 'tooltip-trigger', { href: '#', role: 'button', title: 'Edit', 'aria-label': `Edit ${noun}`, 'data-action': 'edit', 'data-id': item.id },
        createElement('i', 'mdi mdi-pencil text-dark table-icon')));
    } else if (editForm && !canEdit(item) && noActionText) {
      cell.appendChild(createElement('span', 'badge badge-pill badge-soft-danger rounded-pill fs-12', noActionText));
    }
    if (deletable && (!Array.isArray(item.actions) || item.actions.includes('delete'))) {
      const link = h('a', deleteClass, { href: '#', 'data-id': item.id, 'data-bs-toggle': 'tooltip', 'data-bs-placement': 'top', title: 'Delete' },
        createElement('i', 'mdi mdi-delete text-dark table-icon'));
      enableTooltip(link);
      cell.appendChild(link);
    }
    if (statusSwitch && canDo(item, statusSwitch.actions)) cell.appendChild(buildStatusSwitch(item));
    return cell;
  }

  // The Blade wraps long text (text-wrap) in every column except the S.N. and the date columns.
  const listColumns = columns || fields.map(({ name, label, kind, capitalize }) => ({
    label, sortKey: name, capitalize, plain: kind === 'date', text: (item) => String(item[name] ?? ''),   // TODO(UNVERIFIED): confirm the sortable field names with the Java team
  }));

  const buildValueCell = (item, { text, capitalize, plain, node }) => {
    const className = plain ? 'text-sm font-weight-normal' : 'text-sm font-weight-normal text-wrap';
    return node ? h('td', className, {}, node(item)) : createElement('td', className, capitalize ? capitalizeWords(text(item)) : text(item));
  };

  const buildRow = (item, serialNumber) => h('tr', '', {},
    createElement('td', 'text-sm font-weight-normal', String(serialNumber)),
    listColumns.map((column) => buildValueCell(item, column)),
    buildActionCell(item));

  const table = createDataTable({
    mount: tableMount,
    columns: [
      { label: 'S.N.' },
      ...listColumns.map(({ label, sortKey, text, sortValue }) => ({ label, sortKey, value: text, sortValue })),
      { label: 'Action', className: 'text-center' },
    ],
    load: (query) => service.list(query),
    renderRow: buildRow,
    inMemory,
    columnWidths,
    searchPlaceholder: noun,
    emptyText: `No ${noun.toLowerCase()} found.`,
    onError: reportError,
  });

  // ----- Edit (side panel) -----
  function initEditPanel() {
    tableMount.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-action="edit"]');
      if (!button) return;
      event.preventDefault();
      try {
        const [item] = await Promise.all([service.get(button.dataset.id), optionsReady]);   // dropdown options must exist before a value is selected
        editForm.elements[idInputName].value = item.id;
        const defaults = Object.fromEntries(editFields.map((field) => [editInputNameOf(field), field.kind === 'date' ? formatDisplayDate(item[field.name]) : item[field.name]]));
        Object.entries({ ...defaults, ...editValues(item) }).forEach(([inputName, value]) => { editForm.elements[inputName].value = value || ''; });
        enhanceSelectPickers(editForm);
        enhanceDatePickers(editForm);
        editPanel.show();
      } catch (error) {
        reportError(error);
      }
    });

    editForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!validateRequired(editForm)) return;
      setBusy(updateButton, true, 'Updating...');
      let result;
      try {
        result = await service.update(editForm.elements[idInputName].value, readValues(editForm, editFields, editInputNameOf));
      } catch (error) {
        reportError(error);
        return;
      } finally {
        setBusy(updateButton, false);             // release the button now: the popup below waits for the user to press OK
      }
      // As in the Blade: the popup first (the panel stays open behind it); the panel closes and the list reloads after OK.
      await popup.success((result && result.message) || `${noun} updated successfully.`);
      editPanel.hide();
      table.reload();
    });

    // Blade rule: a field marked lettersOnlyOnEdit accepts only letters and spaces in the edit panel
    fields.filter((field) => field.lettersOnlyOnEdit).forEach((field) => allowOnlyLetters(editForm.elements[editInputNameOf(field)]));
    clearInvalidOnInput(editForm);
  }

  // ----- Delete (Blade: confirm, DELETE, success popup, reload) -----
  function initDelete() {
    tableMount.addEventListener('click', async (event) => {
      const button = event.target.closest('.delete');
      if (!button) return;
      event.preventDefault();
      if (!(await popup.confirmDelete())) return;
      try {
        const result = await service.remove(button.dataset.id);
        await popup.success((result && result.message) || `${noun} deleted successfully.`);
        table.reload();
      } catch (error) {
        reportError(error);
      }
    });
  }

  // ----- Status switch (Blade: confirm, toggle, success popup, reload; Cancel reloads too, so the switch goes back) -----
  function initStatusSwitch() {
    tableMount.addEventListener('click', async (event) => {
      const toggle = event.target.closest(`.${STATUS_SWITCH_CLASS}`);
      if (!toggle) return;
      event.preventDefault();
      if (!(await popup.confirm(statusSwitch.confirmText, statusSwitch.confirmButton))) { table.reload(); return; }
      try {
        const result = await service.toggleStatus(toggle.dataset.id);
        const isActive = result && result.data === ACTIVE_STATUS;
        toggle.checked = isActive;                              // the switch follows the server's answer
        toggle.classList.toggle('checked', isActive);
        await popup.success((result && result.message) || statusSwitch.successText);
      } catch (error) {
        reportError(error);
      }
      table.reload();
    });
  }

  if (editForm) initEditPanel();
  if (deletable) initDelete();
  if (statusSwitch) initStatusSwitch();
  clearInvalidOnInput(addForm);
  addRows.reset();
  table.reload();
}
