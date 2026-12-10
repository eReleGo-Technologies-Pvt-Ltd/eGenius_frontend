import { h } from './dom.js';
import { enhanceSelectPickers } from './formPlugins.js';

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);

// Fills the "Select Variables" dropdown. bootstrap-select shows data-content as HTML (a coloured badge, like the Blade), so the server text is escaped first.
//   fillTokenSelect(select, [{ value, text, badge, rest }])
export function fillTokenSelect(select, entries) {
  select.replaceChildren(
    h('option', '', { value: '' }, 'Select Variables'),
    ...entries.map(({ value, text, badge, rest }) => h('option', '', { value, 'data-content': `<span class='badge-soft-info p-1 rounded fw-bolder'>${escapeHtml(badge)}</span> - ${escapeHtml(rest)}` }, text)),
  );
  enhanceSelectPickers(select.parentElement);
}

// Fills a select of certificate tokens grouped by entity (the Blade's <optgroup> list).
//   fillEntityTokenSelect(select, entities, { groupLabel: (entity) => '', optionText: (column) => '' })   // entities: [{ entity, columns }]; the option value is [#entity.column#]
export function fillEntityTokenSelect(select, entities, { groupLabel, optionText }) {
  select.replaceChildren(...entities.map(({ entity, columns }) => h('optgroup', '', { label: groupLabel(entity) },
    Object.values(columns || {}).map((column) => h('option', '', { value: `[#${entity}.${column}#]` }, optionText(column))))));
  select.selectedIndex = -1;
  enhanceSelectPickers(select.parentElement);
}

// Fills a select of plain tokens (the Blade's "Tokens For Manual Entry"): the option value is [$token].
export function fillManualTokenSelect(select, tokens, optionText) {
  select.replaceChildren(...tokens.map((token) => h('option', '', { value: `[$${token}]` }, optionText(token))));
  select.selectedIndex = -1;
  enhanceSelectPickers(select.parentElement);
}
