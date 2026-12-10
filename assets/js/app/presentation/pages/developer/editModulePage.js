import { moduleService } from '../../../business/developer/moduleService.js';
import { pageUrl } from '../../../core/config.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { loadParentModules, readModuleForm } from './moduleForm.js';
import { reportError } from '../../components/reportError.js';

const moduleForm = document.getElementById('moduleForm');
const submitButton = document.getElementById('submit');
const moduleId = new URLSearchParams(window.location.search).get('id');     // the Blade route is /etpl/module/{id}
const MODULE_LIST_PAGE = pageUrl('pages/developer/module.html');

let loadedPriority = '';                                                    // not on the form; sent back unchanged

async function showModule() {
  if (!moduleId) { await popup.error('Module not found.'); window.location.replace(MODULE_LIST_PAGE); return; }
  try {
    await loadParentModules(moduleForm, moduleService);
    const module = await moduleService.get(moduleId);
    moduleService.fields.forEach(({ name }) => { moduleForm.elements[name].value = module[name] || ''; });
    loadedPriority = module.priority || '';
    enhanceSelectPickers(moduleForm);
  } catch (error) {
    reportError(error);
  }
}

moduleForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!validateRequired(moduleForm)) return;
  setBusy(submitButton, true, 'Submitting...');
  let result;
  try {
    result = await moduleService.update(moduleId, { ...readModuleForm(moduleForm, moduleService), priority: loadedPriority });
  } catch (error) {
    reportError(error);
    return;
  } finally {
    setBusy(submitButton, false);                 // release the button now: the popup below waits for the user to press OK
  }
  await popup.success((result && result.message) || 'Module updated successfully.');
  window.location.replace(MODULE_LIST_PAGE);
});

clearInvalidOnInput(moduleForm);
showModule();
