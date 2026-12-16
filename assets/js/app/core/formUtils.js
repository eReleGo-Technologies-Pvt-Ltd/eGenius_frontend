export function setBusy(button, busy, busyLabel = 'Please wait…') {
  if (!button) return;
  if (busy) { button.dataset.label = button.textContent; button.textContent = busyLabel; button.disabled = true; }
  else { button.textContent = button.dataset.label || button.textContent; button.disabled = false; }
}

export function setFieldsLocked(form, locked) {
  form.querySelectorAll('input').forEach((input) => { input.readOnly = locked; });
  form.setAttribute('aria-busy', locked ? 'true' : 'false');
}

// Same input rule as the old Laravel forms (onkeypress): only letters and spaces can be typed or pasted.
export function allowOnlyLetters(input) {
  input.addEventListener('input', () => {
    const cleaned = input.value.replace(/[^A-Za-z ]/g, '');
    if (cleaned !== input.value) input.value = cleaned;
  });
}

// Same input rule as the old Laravel forms (onkeypress charCode 48-57): only digits can be typed or pasted.
export function allowOnlyDigits(input) {
  input.addEventListener('input', () => {
    const cleaned = input.value.replace(/\D/g, '');
    if (cleaned !== input.value) input.value = cleaned;
  });
}

// Same input rule as the old Laravel forms (.allow_decimal): only digits and dots can be typed or pasted.
export function allowOnlyDecimal(input) {
  input.addEventListener('input', () => {
    const cleaned = input.value.replace(/[^0-9.]/g, '');
    if (cleaned !== input.value) input.value = cleaned;
  });
}

// Same input rule as the Blade's keypress filters with a regex (Organization name / address): only characters matching `allowedCharacter` can be
// typed or pasted, and the text cannot start with a space.
export function allowOnlyCharacters(input, allowedCharacter) {
  input.addEventListener('input', () => {
    const cleaned = [...input.value].filter((character) => allowedCharacter.test(character)).join('').replace(/^ +/, '');
    if (cleaned !== input.value) input.value = cleaned;
  });
}

// Required-field check with the Laravel pages' look (Parsley.js): the field gets the error classes and a red
// "This value is required." line under it (styles: assets/css/parsley.css). Returns true when the form is valid.
const REQUIRED_MESSAGE = 'This value is required.';
const ERROR_LIST_CLASS = 'parsley-errors-list';

// The element the message goes right after, like Parsley: the field itself (inside its column, so a row's other columns stay in place),
// its bootstrap-select wrapper, or the Dropify box of a file input.
const messageAnchor = (field) => field.closest('.bootstrap-select') || field.closest('.dropify-wrapper') || field;

// A rich-text box (its textarea is hidden by the editor) shows the message in the container the page names, like Parsley's errors-container
// (data-parsley-errors-container=".contentError"), which sits under the editor.
const errorsContainer = (field) => {
  const selector = field.tagName === 'TEXTAREA' ? field.dataset.parsleyErrorsContainer : null;
  return selector ? (field.form || document).querySelector(selector) : null;
};

function showRequiredMessage(field, message = REQUIRED_MESSAGE) {
  const anchor = messageAnchor(field);
  const container = errorsContainer(field);
  const existing = container ? container.querySelector(':scope > .' + ERROR_LIST_CLASS) : anchor.nextElementSibling;
  if (existing && existing.classList.contains(ERROR_LIST_CLASS)) existing.remove();
  const list = document.createElement('ul');
  list.className = `${ERROR_LIST_CLASS} filled`;
  const item = document.createElement('li');
  item.className = 'parsley-required';
  item.textContent = message;
  list.appendChild(item);
  if (container) container.appendChild(list); else anchor.insertAdjacentElement('afterend', list);
}

function clearRequiredMessage(field) {
  const container = errorsContainer(field);
  const next = container ? container.querySelector(':scope > .' + ERROR_LIST_CLASS) : messageAnchor(field).nextElementSibling;
  if (next && next.classList.contains(ERROR_LIST_CLASS)) next.remove();
}

function markField(field, empty) {
  field.classList.toggle('is-invalid', empty);
  field.classList.toggle('text-danger', empty);
  if (empty) showRequiredMessage(field); else clearRequiredMessage(field);
}

// A field error of our own (same look as the required line): used for rules that are not "required".
export function showFieldError(field, message) {
  field.classList.add('is-invalid', 'text-danger');
  showRequiredMessage(field, message);
}

export function validateRequired(form) {
  let firstInvalid = null;
  form.querySelectorAll('[required]').forEach((field) => {
    const empty = !field.value.trim();
    markField(field, empty);
    if (empty && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) firstInvalid.focus({ preventScroll: false });
  return !firstInvalid;
}

// Parsley's reset(): removes the error classes and "This value is required." lines of every required field of the form.
export function clearValidation(form) {
  form.querySelectorAll('[required]').forEach((field) => markField(field, false));
}

// Like Parsley's triggerAfterFailure: once a field has failed, it is checked again while the user types / changes it / leaves it.
export function clearInvalidOnInput(form) {
  ['input', 'change', 'focusout'].forEach((eventName) => form.addEventListener(eventName, (event) => {
    const field = event.target;
    if (!(field instanceof HTMLElement) || !field.matches('[required]') || !field.classList.contains('is-invalid')) return;
    markField(field, !field.value.trim());
  }));
}

// { fieldName: value } of the named fields inside a form or row.
export function readFieldValues(container, names) {
  return Object.fromEntries(names.map((name) => [name, container.querySelector(`[name="${name}"]`).value]));
}

// A single select without a default option (no `selected`) shows its title with no choice, as bootstrap-select does in the Blade; a browser would pick the first option.
export function showSelectTitles(form) {
  form.querySelectorAll('select:not([multiple])').forEach((select) => { if (!select.querySelector('option[selected]')) select.selectedIndex = -1; });
}

// Clears a form back to the HTML defaults. A select without a default option shows its title (no choice), like the Blade after a page reload.
export function resetForm(form) {
  form.reset();
  form.querySelectorAll('select').forEach((select) => { if (!select.querySelector('option[selected]')) select.selectedIndex = -1; });
}
