import { subjectActivityService } from '../../../business/configurations/subjectActivityService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { createRepeater } from '../../components/repeater.js';
import { reportError } from '../../components/reportError.js';

const subjectId = new URLSearchParams(window.location.search).get('subject');   // the Blade route is /etpl/subject-activities/{id}
const LIST_PAGE = pageUrl('pages/configurations/subject-activities.html');
const HIDDEN_CLASS = 'd-none';

const subjectNameInput = document.getElementById('subjectName');
const activitiesForm = document.getElementById('subjectActivitiesForm');
const repeaterElement = document.getElementById('repeater');
const addMoreButton = document.getElementById('add_more');
const editButtons = document.querySelector('.editButtonDiv');
const saveButtons = document.querySelector('.addButtonDiv');
const submitButton = document.getElementById('submit');

let activityRows = null;

// ----- Rows the page shows when it opens (the same markup the Blade renders on the server) -----
function buildActivityRow(activity, number, total) {
  const deleteButton = h('button', `btn btn-outline-danger btn-xs m-0 mt-3 mb-sm-3 delete_button ${HIDDEN_CLASS}`, { id: activity.id, type: 'button', disabled: total === 1 },
    createElement('i', 'fa-solid fa-trash'));
  return h('div', 'row', { id: `section_${number}`, 'data-id': String(number) },
    h('div', 'form-floating col-12 col-lg-11 p-2', {},
      h('input', 'form-control editable', { type: 'text', name: 'activities', id: 'activities', placeholder: '', autocomplete: 'off', value: activity.title, required: true, readonly: true }),
      h('label', '', { for: 'activities' }, 'Activities', createElement('span', 'text-danger', '*')),
      h('input', '', { type: 'hidden', name: 'activitiesId', value: activity.id })),
    h('div', 'col-12 col-lg-1', {}, deleteButton));
}

function buildEmptyRow() {
  return h('div', 'row', { id: 'section_1', 'data-id': '1' },
    h('div', 'form-floating col-12 col-lg-11 p-2', {},
      h('input', 'form-control editable', { type: 'text', name: 'activities', id: 'activities', placeholder: '', autocomplete: 'off', required: true, readonly: true }),
      h('label', '', { for: 'activities' }, 'Activities', createElement('span', 'text-danger', '*'))));
}

function showSubject({ subjectName, activities }) {
  subjectNameInput.value = subjectName || '';
  const rows = activities.length ? activities.map((activity, index) => buildActivityRow(activity, index + 1, activities.length)) : [buildEmptyRow()];
  repeaterElement.append(...rows);
  const totalCount = repeaterElement.querySelector('[name="totalCount"]');
  totalCount.value = String(rows.length);
  activityRows = createRepeater({ container: repeaterElement, template: document.getElementById('activityRowTemplate'), startCount: rows.length });
}

// ----- Edit / Close (the Blade shows the activities read-only until Edit is pressed) -----
function setEditing(isEditing) {
  repeaterElement.querySelectorAll('.editable').forEach((input) => { input.readOnly = !isEditing; });
  editButtons.classList.toggle(HIDDEN_CLASS, isEditing);
  saveButtons.classList.toggle(HIDDEN_CLASS, !isEditing);
  addMoreButton.classList.toggle(HIDDEN_CLASS, !isEditing);
  repeaterElement.querySelectorAll('.delete_button').forEach((button) => button.classList.toggle(HIDDEN_CLASS, !isEditing));
}

document.getElementById('editButton').addEventListener('click', () => setEditing(true));
document.getElementById('cancelButton').addEventListener('click', () => setEditing(false));
addMoreButton.addEventListener('click', () => activityRows.addRow());

// ----- Delete one saved activity -----
repeaterElement.addEventListener('click', async (event) => {
  const button = event.target.closest('.delete_button');
  if (!button || button.disabled) return;
  event.preventDefault();
  if (!(await popup.confirmDelete())) return;
  try {
    const result = await subjectActivityService.removeActivity(button.id);
    await popup.success((result && result.message) || 'Activity deleted successfully.');
    window.location.reload();
  } catch (error) {
    reportError(error);
  }
});

// ----- Update: saved activities are renamed (their id is sent), new ones are added -----
const readActivities = () => activityRows.rows().map((row) => {
  const idInput = row.querySelector('[name="activitiesId"]');
  return { id: idInput ? idInput.value : '', title: row.querySelector('[name="activities"]').value };
});

activitiesForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(activitiesForm)) return;
  setBusy(submitButton, true, 'Updating...');
  let result;
  try {
    result = await subjectActivityService.update(subjectId, readActivities());
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);                 // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Subject activities updated successfully.');
  window.location.reload();
});

async function start() {
  if (!subjectId) { await popup.error('Subject not found.'); window.location.replace(LIST_PAGE); return; }
  try {
    showSubject(await subjectActivityService.get(subjectId));
  } catch (error) {
    reportError(error);
  }
}

clearInvalidOnInput(activitiesForm);
start();
