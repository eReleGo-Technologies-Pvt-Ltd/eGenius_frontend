import { generalSettingsService, SECTIONS } from '../../../business/general-settings/generalSettingsService.js';
import { setBusy } from '../../../core/formUtils.js';
import { createElement } from '../../components/dom.js';
import { enableTooltip } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

// General Settings (Blade: GeneralSettings/generalSettings). Markup: pages/general-settings/general-settings.html.
const BUSY_LABEL = ' Submitting...';
const ENABLED_TEXT = 'Enabled';
const DISABLED_TEXT = 'Disabled';
const STATUS_TEXT_SELECTOR = 'p.text-secondary';       // the "Enabled" / "Disabled" line left of each switch

const settingsForm = document.getElementById('generalSettingsForm');
const submitButton = document.getElementById('submit');
const switchFor = (switchId) => document.getElementById(switchId);

function showSettings(values) {
  SECTIONS.forEach(({ switchId }) => {
    const sectionSwitch = switchFor(switchId);
    sectionSwitch.checked = values[switchId];
    sectionSwitch.closest('.d-flex').querySelector(STATUS_TEXT_SELECTOR).textContent = values[switchId] ? ENABLED_TEXT : DISABLED_TEXT;
  });
}

async function loadSettings() {
  try {
    showSettings(await generalSettingsService.load());
  } catch (error) {
    reportError(error);
  }
}

function setSubmitting(submitting) {
  setBusy(submitButton, submitting, BUSY_LABEL);
  if (submitting) submitButton.prepend(createElement('span', 'spinner-border spinner-border-sm'));
}

settingsForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setSubmitting(true);
  const values = Object.fromEntries(SECTIONS.map(({ switchId }) => [switchId, switchFor(switchId).checked]));
  try {
    const message = await generalSettingsService.save(values);
    setSubmitting(false);                             // release the button before the popup waits for OK
    await popup.success(message);
    window.location.reload();
  } catch (error) {
    setSubmitting(false);
    reportError(error);
  }
});

SECTIONS.forEach(({ switchId }) => enableTooltip(switchFor(switchId)));
loadSettings();
