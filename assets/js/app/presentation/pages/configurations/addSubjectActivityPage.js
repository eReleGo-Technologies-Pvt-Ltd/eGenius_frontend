import { subjectActivityService } from '../../../business/configurations/subjectActivityService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { capitalizeWords } from '../../../core/textUtils.js';
import { enhanceAutocomplete } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { createRepeater } from '../../components/repeater.js';
import { reportError } from '../../components/reportError.js';

const subjectInput = document.getElementById('subject');
const subjectIdInput = document.getElementById('id_subject');
const subjectNameLabel = document.getElementById('selectedSubjectName');
const sections = document.querySelectorAll('[data-subject-section]');         // the alert and the form, shown after a subject is chosen
const activitiesForm = document.getElementById('subjectActivitiesForm');
const repeaterElement = document.getElementById('repeater');
const submitButton = document.getElementById('submit');
const LIST_PAGE = pageUrl('pages/configurations/subject-activities.html');


let selectedSubjectId = '';

// The hidden idSubject input is only in the first row, like the Blade.
function prepareRow(row, { isAddedRow }) {
  const idInput = row.querySelector('[name="idSubject"]');
  if (isAddedRow) idInput.remove();
  else idInput.value = selectedSubjectId;
}

const activityRows = createRepeater({ container: repeaterElement, template: document.getElementById('activityRowTemplate'), onRowAdded: prepareRow });

// ----- Search subject (autocomplete) -----
function selectSubject({ id, label }) {
  selectedSubjectId = id;
  subjectIdInput.value = id;
  subjectNameLabel.textContent = capitalizeWords(label);
  activityRows.reset();
  sections.forEach((section) => { section.hidden = false; });
}

enhanceAutocomplete(subjectInput, { search: (term) => subjectActivityService.searchSubjects(term), onSelect: selectSubject });

// ----- Save activities -----
const readActivities = () => activityRows.rows().map((row) => ({ title: row.querySelector('[name="activities"]').value }));

activitiesForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(activitiesForm)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await subjectActivityService.create({ subjectId: selectedSubjectId, activities: readActivities() });
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);                 // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Subject activities added successfully.');
  window.location.replace(LIST_PAGE);
});

clearInvalidOnInput(activitiesForm);
