import { authService } from '../../business/auth/authService.js';
import { createElement, h } from './dom.js';
import { popup } from './popup.js';

const UNAUTHORIZED_STATUS = 401;

// Institute and academic-year dropdowns of the navbar (tasks W5 / P5). Shown only when the login has more than one choice.
// Choosing one calls POST /auth/switch, stores the new tokens and reloads the page so every list uses the new context.
function buildSelect({ name, label, options, selectedId }) {
  const select = h('select', 'form-select form-select-sm context-select', { name, 'aria-label': label, title: label },
    options.map(({ id, text }) => h('option', '', { value: id, selected: id === selectedId }, text)));
  return select;
}

export async function mountContextSwitcher(container) {
  let options;
  try {
    options = await authService.getSwitchOptions();
  } catch (error) {
    if (error.status !== UNAUTHORIZED_STATUS) console.warn('Could not load the institute / year list.');   // the navbar still works without it
    return;
  }
  const hasInstitutions = options.institutions.length > 1;
  const hasYears = options.academicYears.length > 1;
  if (!hasInstitutions && !hasYears) return;

  const institutionSelect = hasInstitutions ? buildSelect({
    name: 'institutionId', label: 'Institute', selectedId: options.selectedInstitutionId,
    options: options.institutions.map((institution) => ({ id: institution.id, text: institution.name })),
  }) : null;
  const yearSelect = hasYears ? buildSelect({
    name: 'yearId', label: 'Academic year', selectedId: options.selectedYearId,
    options: options.academicYears.map((year) => ({ id: year.id, text: year.label })),
  }) : null;
  const selects = [institutionSelect, yearSelect].filter(Boolean);

  async function onChange() {
    selects.forEach((select) => { select.disabled = true; });
    try {
      await authService.switchContext({
        profileId: options.profileId,
        institutionId: institutionSelect ? institutionSelect.value : options.selectedInstitutionId,
        yearId: yearSelect ? yearSelect.value : options.selectedYearId,
      });
      window.location.reload();
    } catch (error) {
      selects.forEach((select) => { select.disabled = false; });
      if (institutionSelect) institutionSelect.value = options.selectedInstitutionId;
      if (yearSelect) yearSelect.value = options.selectedYearId;
      if (error.status !== UNAUTHORIZED_STATUS) await popup.error(error.message);
    }
  }
  selects.forEach((select) => select.addEventListener('change', onChange));
  container.prepend(h('div', 'context-switcher d-flex gap-2 me-3 align-items-center', {}, selects));
}
