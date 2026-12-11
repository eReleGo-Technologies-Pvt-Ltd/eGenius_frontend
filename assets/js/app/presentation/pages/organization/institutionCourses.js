import { institutionService } from '../../../business/organization/institutionService.js';
import { enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { createRepeater } from '../../components/repeater.js';
import { fillSelectOptions } from '../../components/selectOptions.js';

// Institution Settings course rows (Blade: editOrganizationInstitution, #repeater_{n}_2 with Board/University, Institution Type, Course,
// Stream, Combination, Institution Code). Markup: <template id="institutionCourseRowSavedTemplate"> (rows of a saved institution),
// <template id="institutionCourseRowNewTemplate"> (first row of a new institution) and <template id="institutionCourseRowAddedTemplate">
// (rows added with Add New / +). "{n}" = accordion number, "{k}" = row number in the tokens of their attributes.
// Each select loads the next one (Swagger: GET /v1/course-masters/etpl/boards, /institution-types, /courses, /streams, /combinations).

const TOKEN_ACCORDION = '{n}';
const TOKEN_ROW = '{k}';
const DELETED_FALLBACK = 'Deleted successfully.';

const SELECT_NAMES = Object.freeze({
  board: 'board_university[]',
  type: 'institution_type[]',
  course: 'course[]',
  stream: 'stream[]',
});

// [select that was chosen, select it fills, lookup with the Swagger query params]
const CASCADE = Object.freeze([
  { from: 'board', to: 'type', load: (v) => institutionService.institutionTypes({ boardId: v.board }) },
  { from: 'type', to: 'course', load: (v) => institutionService.courses({ boardId: v.board, institutionTypeId: v.type }) },
  { from: 'course', to: 'stream', load: (v) => institutionService.streams({ boardId: v.board, institutionTypeId: v.type, courseId: v.course }) },
  { from: 'stream', to: 'combination', load: (v) => institutionService.combinations({ boardId: v.board, institutionTypeId: v.type, courseId: v.course, streamId: v.stream }) },
]);
const LEVELS = Object.freeze(['board', 'type', 'course', 'stream', 'combination']);

let boardsRequest = null;                                  // the boards are the same for every row: asked once per page
const loadBoards = () => {
  if (!boardsRequest) boardsRequest = institutionService.boards().catch((error) => { boardsRequest = null; throw error; });
  return boardsRequest;
};

const selectsOf = (row) => ({
  board: row.querySelector(`[name="${SELECT_NAMES.board}"]`),
  type: row.querySelector(`[name="${SELECT_NAMES.type}"]`),
  course: row.querySelector(`[name="${SELECT_NAMES.course}"]`),
  stream: row.querySelector(`[name="${SELECT_NAMES.stream}"]`),
  combination: row.querySelector('select[multiple]'),
});

const valuesOf = (row) => {
  const selects = selectsOf(row);
  return { board: selects.board.value, type: selects.type.value, course: selects.course.value, stream: selects.stream.value };
};

function applyTokens(row, index, number) {
  [row, ...row.querySelectorAll('*')].forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      if (attribute.value.includes(TOKEN_ACCORDION) || attribute.value.includes(TOKEN_ROW)) {
        element.setAttribute(attribute.name, attribute.value.replaceAll(TOKEN_ACCORDION, String(index)).replaceAll(TOKEN_ROW, String(number)));
      }
    });
  });
}

function cloneRow(templateId, index, number) {
  const row = document.getElementById(templateId).content.firstElementChild.cloneNode(true);
  applyTokens(row, index, number);
  return row;
}

// Puts [{ id, label }] into a select; the select shows its title until a value is chosen (value / values: the ids to preselect).
function setOptions(select, options, value = null) {
  select.replaceChildren();
  fillSelectOptions(select, (options || []).map((option) => ({ value: option.id, label: option.label })));
  enhanceSelectPickers(select.parentElement);
  if (value && (!Array.isArray(value) || value.length)) setSelectPickerValue(select, value);
}

const clearOptions = (select) => setOptions(select, []);

async function fillBoards(row, boardId = null) {
  setOptions(selectsOf(row).board, await loadBoards(), boardId);
}

// The saved choices of one row: each level is loaded with the ids chosen above it, then its saved id is preselected.
async function fillSavedRow(row, course) {
  await fillBoards(row, course.boardUniversityId);
  const saved = { type: course.institutionTypeId, course: course.courseId, stream: course.streamId, combination: course.combinationIds };
  const selects = selectsOf(row);
  for (const step of CASCADE) {
    if (!selects[step.from].value) break;
    const options = await step.load(valuesOf(row));          // eslint-disable-line no-await-in-loop
    setOptions(selects[step.to], options, saved[step.to]);
  }
}

// A select was changed: the levels below it are emptied and the next one is loaded (the answer is dropped when the choice has changed meanwhile).
async function onChosen(row, fromLevel) {
  const selects = selectsOf(row);
  LEVELS.slice(LEVELS.indexOf(fromLevel) + 1).forEach((level) => clearOptions(selects[level]));
  const step = CASCADE.find((item) => item.from === fromLevel);
  const chosen = selects[fromLevel].value;
  if (!chosen) return;
  try {
    const options = await step.load(valuesOf(row));
    if (selects[fromLevel].value === chosen) setOptions(selects[step.to], options);
  } catch (error) {
    reportError(error);
  }
}

function wireCascade(container) {
  container.addEventListener('change', (event) => {
    const select = event.target.closest('select');
    const level = select && Object.keys(SELECT_NAMES).find((key) => SELECT_NAMES[key] === select.name);
    if (level) onChosen(select.closest('.row[data-id]'), level)   // (an added row's board select carries its own data-id);
  });
}

function wireDelete(container) {
  container.addEventListener('click', async (event) => {
    const button = event.target.closest('.institution_settings_delete');
    if (!button || button.disabled) return;
    event.preventDefault();
    if (!(await popup.confirmDelete())) return;
    let result;
    try {
      result = await institutionService.removeCourse(button.id);
    } catch (error) {
      reportError(error);
      return;
    }
    await popup.success((result && result.message) || DELETED_FALLBACK);
    window.location.reload();                                // Blade: the row is removed and the page reloads
  });
}

const fieldOf = (row, name) => row.querySelector(`[name="${name}"]`);

function markRowSaved(row, course, savedCount) {
  fieldOf(row, 'institutionCourseMasterId[]').value = course.id || '';
  fieldOf(row, 'institution_code[]').value = course.institutionCode || '';
  const deleteButton = row.querySelector('.institution_settings_delete');
  if (!course.id) { deleteButton.remove(); return; }         // the Blade's empty first row has no trash button
  deleteButton.id = course.id;
  if (savedCount === 1) deleteButton.disabled = true;        // the last course cannot be deleted
}

// Course rows of one institution panel. mode 'saved': detail.courses (or one empty row); 'new': one empty row with the + button.
//   const courses = setupCourseRows(form, index, isSaved, detail.courses);   courses.read()  // [{ id, boardUniversityId, ... }]
export function setupCourseRows(form, index, isSaved, savedCourses = []) {
  const container = form.querySelector(`#repeater_${index}_2`);
  const counter = container.querySelector('[name="totalCourseCount"]');
  const saved = isSaved ? savedCourses || [] : [];
  const firstRows = isSaved ? Math.max(saved.length, 1) : 1;
  const templateId = isSaved ? 'institutionCourseRowSavedTemplate' : 'institutionCourseRowNewTemplate';
  for (let number = 1; number <= firstRows; number += 1) {
    const row = cloneRow(templateId, index, number);
    container.append(row);
    if (isSaved) markRowSaved(row, saved[number - 1] || {}, saved.length);
  }
  counter.value = String(firstRows);

  const repeater = createRepeater({
    container,
    template: document.getElementById('institutionCourseRowAddedTemplate'),
    startCount: firstRows,
    onRowAdded: (row, { count }) => {
      applyTokens(row, index, count);
      counter.value = String(count);
      enhanceSelectPickers(row);
      fillBoards(row).catch(reportError);
    },
  });
  wireCascade(container);
  wireDelete(container);

  const addButton = form.querySelector(`#add_more_mapping_${index}`);
  if (isSaved) addButton.addEventListener('click', () => repeater.addRow());   // the "Add New" button below the rows (the new form's + sits in its first row)

  const rows = () => repeater.rows();
  rows().forEach((row, position) => {
    const course = saved[position];
    (course ? fillSavedRow(row, course) : fillBoards(row)).catch(reportError);
  });

  return {
    read: () => rows().map((row) => {
      const selects = selectsOf(row);
      return {
        id: fieldOf(row, 'institutionCourseMasterId[]').value,
        boardUniversityId: selects.board.value,
        institutionTypeId: selects.type.value,
        courseId: selects.course.value,
        streamId: selects.stream.value,
        combinationIds: [...selects.combination.selectedOptions].map((option) => option.value),
        institutionCode: fieldOf(row, 'institution_code[]').value,
      };
    }),
  };
}
