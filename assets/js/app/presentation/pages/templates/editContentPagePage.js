import { contentPageService } from '../../../business/templates/contentPageService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { initContentPageForm } from './contentPageForm.js';
import { reportError } from '../../components/reportError.js';
import { initEditToggle } from './templateFormBehaviour.js';

const pageId = new URLSearchParams(window.location.search).get('id');       // the Blade route is /etpl/content-pages/{id}
const LIST_PAGE = pageUrl('pages/templates/content-pages.html');

const form = document.getElementById('contentPageForm');
const submitButton = document.getElementById('submit');

const content = initContentPageForm(form);
const { setEditing } = initEditToggle({ form, editor: content.editor, textareaName: 'page_content' });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(form)) return;
  setBusy(submitButton, true, 'Updating...');
  let result;
  try {
    result = await contentPageService.update(pageId, content.read());
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);               // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Content page updated successfully.');
  window.location.replace(LIST_PAGE);
});

async function start() {
  if (!pageId) { await popup.error('Content page not found.'); window.location.replace(LIST_PAGE); return; }
  try {
    const [page] = await Promise.all([contentPageService.get(pageId), content.optionsReady]);   // dropdown options must exist before a value is selected
    form.elements.page_id.value = page.id;
    form.elements.institute.value = page.instituteId || '';
    form.elements.page_name.value = page.pageName || '';
    form.elements.page_slug.value = page.pageSlug || '';
    form.elements.page_order.value = page.pageOrder ?? '';
    content.editor.setData(page.pageContent || '');
    enhanceSelectPickers(form);
    setEditing(false);
  } catch (error) {
    reportError(error);
  }
}

clearInvalidOnInput(form);
start();
