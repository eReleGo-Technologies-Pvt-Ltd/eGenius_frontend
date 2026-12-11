import { h } from '../../components/dom.js';

// Saved attachments of the edit organization page (Blade: data-default-file on the Dropify input, the green download link under it, and the
// disabled view-mode copy of every saved file).
const DOWNLOAD_LINK_CLASS = 'btn btn-outline-success btn-xs mt-3';
const DOWNLOAD_ICON_CLASS = 'fa-solid fa-circle-down icon-font';
const FILE_HEIGHT = '100';
const HIDDEN_CLASS = 'd-none';

// editableRoot: holds the editable columns (label + file input + .text-center), each file input named like the Blade.
// viewRow: where the disabled view copies of the saved files go.
// urlsByInputName: { inputName: savedFileUrl } (empty / missing = nothing saved, nothing shown).
// starredInputNames: inputs whose view copy shows the red required star (Blade: only the Login Page Background copy).
export function showSavedFiles(editableRoot, viewRow, urlsByInputName, starredInputNames = []) {
  Object.entries(urlsByInputName).forEach(([inputName, url]) => {
    const input = editableRoot.querySelector(`input[type="file"][name="${inputName}"]`);
    if (!input || !url) return;
    const column = input.parentElement;
    input.setAttribute('data-default-file', url);
    column.querySelector('.text-center').append(h('a', DOWNLOAD_LINK_CLASS, { href: url, target: '_blank', rel: 'noopener', type: 'button' }, h('span', DOWNLOAD_ICON_CLASS)));

    const viewColumnClass = column.className.split(' ').filter((token) => token !== HIDDEN_CLASS).join(' ');
    const viewInput = h('input', input.className, {
      type: 'file',
      'data-height': FILE_HEIGHT,
      id: 'customFile',
      'data-allowed-file-extensions': input.getAttribute('data-allowed-file-extensions'),
      'data-default-file': url,
      disabled: true,
    });
    viewRow.append(h('div', viewColumnClass, {}, h('label', 'control-label', {}, column.querySelector('.control-label').textContent, starredInputNames.includes(inputName) ? h('span', 'text-danger', {}, '*') : null), viewInput));
  });
}
