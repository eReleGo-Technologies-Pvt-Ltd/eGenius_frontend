import { ACCESS_CHOICES, ACCESS_NO, ACCESS_YES, READ_RECIPIENT_CHOICES, READ_RECIPIENT_YES, institutionNotificationService } from '../../../business/certificates-notifications/institutionNotificationService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { createAttachmentDropzone } from '../../components/fileDropzone.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { createRichTextEditor } from '../../components/richTextEditor.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { reportError } from '../../components/reportError.js';

const form = document.getElementById('institutionNotificationForm');
const submitButton = document.getElementById('submit');
const LIST_PAGE = pageUrl('pages/certificates-notifications/institution-notification.html');
const { elements } = form;

const institutionsSelect = elements['institutions[]'];
const modulesSelect = elements['modules[]'];
const usersSelect = elements['user_type[]'];
const commentUsersSelect = elements['user_type_for_comments[]'];
const commentsContainer = document.getElementById('commentsUserTypeAccessContainer');
const accessColumns = form.querySelectorAll('.read_access');
const accessSelects = form.querySelectorAll('.required_attribute');

const editor = createRichTextEditor('notification_description');
const attachments = createAttachmentDropzone('attachment-dropzone');

const selectedValues = (select) => [...select.selectedOptions].map((option) => option.value);

// ----- Access fields: shown only when the read recipient is YES; the comment users only when comments are allowed (and then they are required) -----
function setVisible(element, isVisible) {
  element.hidden = !isVisible;
}

function setRequired(select, isRequired) {
  select.required = isRequired;
}

function updateCommentsAccess() {
  // As on the Blade page: the comment users show whenever the read recipient is YES, unless comments are set to NO; they are required only when comments are YES.
  const hasAccess = elements.read_recipient.value === READ_RECIPIENT_YES;
  setVisible(commentsContainer, hasAccess && elements.access_for_comments.value !== ACCESS_NO);
  setRequired(commentUsersSelect, hasAccess && elements.access_for_comments.value === ACCESS_YES);
}

function updateReadRecipientAccess() {
  const hasAccess = elements.read_recipient.value === READ_RECIPIENT_YES;
  accessColumns.forEach((column) => setVisible(column, hasAccess));
  accessSelects.forEach((select) => setRequired(select, hasAccess));
  updateCommentsAccess();
}

elements.read_recipient.addEventListener('change', updateReadRecipientAccess);
elements.access_for_comments.addEventListener('change', updateCommentsAccess);

// ----- Dropdowns from the API -----
function fillDropdown(select, options) {
  fillSelectOptions(select, options);
  enhanceSelectPickers(form);
}

function fillChoices() {
  fillSelectOptions(elements.read_recipient, READ_RECIPIENT_CHOICES);
  // Nothing is preselected, as on the live Blade page: Access for Read Recipient shows its title, the access row stays hidden until YES is chosen,
  // and Like / Unlike / Comments then show their titles until a choice is made (all required).
  [elements.access_for_like, elements.access_for_unlike, elements.access_for_comments].forEach((select) => fillSelectOptions(select, ACCESS_CHOICES));
  updateReadRecipientAccess();
  enhanceSelectPickers(form);
}

async function loadOptions() {
  fillChoices();
  try {
    const [institutes, roles] = await Promise.all([institutionNotificationService.loadInstitutes(), institutionNotificationService.loadRoles()]);
    fillDropdown(institutionsSelect, institutes);
    fillDropdown(usersSelect, roles);
    fillDropdown(commentUsersSelect, roles);
  } catch (error) {
    reportError(error);
  }
}

// The modules of the chosen institutions (the Blade replaces the whole list each time the institutions change)
institutionsSelect.addEventListener('change', async () => {
  try {
    fillDropdown(modulesSelect, await institutionNotificationService.loadInstitutionModules(selectedValues(institutionsSelect)));
  } catch (error) {
    reportError(error);
  }
});

// ----- Save -----
const readValues = () => ({
  title: elements.notification_title.value,
  description: editor.getData(),
  institutionIds: selectedValues(institutionsSelect),
  moduleIds: selectedValues(modulesSelect),
  roleIds: selectedValues(usersSelect),
  readRecipient: elements.read_recipient.value,
  accessForLike: elements.access_for_like.value,
  accessForUnlike: elements.access_for_unlike.value,
  accessForComments: elements.access_for_comments.value,
  commentRoleIds: selectedValues(commentUsersSelect),
  attachments: attachments.getFiles(),
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await institutionNotificationService.create(readValues());
  } catch (error) {
    reportError(error);                         // an "already exists" answer (409) is a warning, like the Blade
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Notification added successfully.');
  window.location.replace(LIST_PAGE);
});

clearInvalidOnInput(form);
loadOptions();
