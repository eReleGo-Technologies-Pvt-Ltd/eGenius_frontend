// The "+ / x" repeater of the Blade forms: rows are cloned from a <template> and carry the same attributes as the rows the Blade's JavaScript builds
// (id="section_N", data-id="N", the first row's "+" button id="add_more", the "x" button of an added row id="N" in a "col-1" column).
const ADDED_ROW_ACTIONS_CLASS = 'col-1';
const FIRST_ROW_ADD_BUTTON_ID = 'add_more';
const ROW_SELECTOR = ':scope > [data-id]';           // every row of a repeater
const ROW_ANCESTOR_SELECTOR = '[data-id]';

//   const rows = createRepeater({ container, template, onRowAdded: (row, { count, isAddedRow }) => {}, startCount: 0 });
//   rows.reset();   // one empty first row     rows.addRow();   rows.rows()   // all row elements
// The template row holds the "+" button (data-action="add-row") and/or the "x" button (data-action="remove-row"); the one a row does not need is removed.
// addedRowActionsClass: class of the column that holds the "x" button of an added row (default 'col-1'; the Organization Blade keeps 'col-12 col-lg-1').
export function createRepeater({ container, template, onRowAdded = () => {}, startCount = 0, addedRowActionsClass = ADDED_ROW_ACTIONS_CLASS }) {
  let count = startCount;                             // startCount: rows that are already on the page (edit pages)
  const rows = () => [...container.querySelectorAll(ROW_SELECTOR)];

  function addRow() {
    const row = template.content.firstElementChild.cloneNode(true);
    const isAddedRow = rows().length > 0;
    count += 1;
    row.id = `section_${count}`;
    row.dataset.id = String(count);
    const addButton = row.querySelector('[data-action="add-row"]');
    const removeButton = row.querySelector('[data-action="remove-row"]');
    if (isAddedRow) {
      if (addButton) addButton.remove();
      if (removeButton) { removeButton.hidden = false; removeButton.id = String(count); removeButton.parentElement.className = addedRowActionsClass; }   // templates may mark the "x" hidden (the first row never shows it)
    } else {
      if (removeButton) removeButton.remove();
      if (addButton) { addButton.hidden = false; addButton.id = FIRST_ROW_ADD_BUTTON_ID; }
    }
    container.appendChild(row);
    onRowAdded(row, { count, isAddedRow });
    const totalCount = container.querySelector('[name="totalCount"]');   // the Blade's hidden counter; not every page has it
    if (totalCount) totalCount.value = String(count);
    return row;
  }

  function reset() {
    rows().forEach((row) => row.remove());
    count = 0;
    return addRow();
  }

  container.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    if (button.dataset.action === 'add-row') addRow();
    if (button.dataset.action === 'remove-row') button.closest(ROW_ANCESTOR_SELECTOR).remove();
  });

  return { addRow, reset, rows };
}
