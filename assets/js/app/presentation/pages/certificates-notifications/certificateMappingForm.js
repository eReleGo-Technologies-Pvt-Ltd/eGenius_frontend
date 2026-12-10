import { certificateMappingService, certificateSizeOptions } from '../../../business/certificates-notifications/certificateMappingService.js';
import { capitalizeWords, underscoresToSpaces } from '../../../core/textUtils.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { createRichTextEditor } from '../../components/richTextEditor.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { fillEntityTokenSelect, fillManualTokenSelect } from '../../components/tokenSelect.js';
import { reportError } from '../../components/reportError.js';

// How the Blade writes the entity tokens: the edit page when it opens, and both pages after the institute is changed.
export const LOADED_TOKEN_STYLE = { groupLabel: capitalizeWords, optionText: (column) => capitalizeWords(underscoresToSpaces(column)) };
export const CHANGED_TOKEN_STYLE = { groupLabel: (entity) => entity.toUpperCase(), optionText: underscoresToSpaces };
const manualTokenText = (token) => capitalizeWords(underscoresToSpaces(token));

// Shared by the Add and Edit Certificate Mapping pages: dropdowns from the API, the rich text editor and the two token dropdowns.
//   const mapping = initCertificateMappingForm(form, { portraitSpelling });   await mapping.optionsReady;   mapping.read()   mapping.show(record)
export function initCertificateMappingForm(form, { portraitSpelling }) {
  const { elements } = form;
  const editor = createRichTextEditor('template_description');

  async function fillDropdown(name, load) {
    fillSelectOptions(elements[name], await load());
    enhanceSelectPickers(form);
  }

  // Which dropdowns to fill from GET /institution-certificate-mappings/tokens: entityStyle = how to write the entity tokens (null: leave them), manual = the manual tokens too.
  async function refreshTokens(institutionId, { entityStyle, manual }) {
    try {
      const { entities, manualTokens } = await certificateMappingService.loadTokens(institutionId);
      if (entityStyle) fillEntityTokenSelect(elements.single_token_type, entities, entityStyle);
      if (manual) fillManualTokenSelect(elements.manual_entry_tokan, manualTokens, manualTokenText);
    } catch (error) {
      reportError(error);
    }
  }

  const optionsReady = Promise.all([
    fillDropdown('institute', certificateMappingService.loadInstitutes),
    fillDropdown('template', certificateMappingService.loadTemplates),
    fillDropdown('certificate_size', async () => certificateSizeOptions(portraitSpelling)),
  ]).catch(reportError);

  // Template change: the template's content goes into the editor
  elements.template.addEventListener('change', async () => {
    if (!elements.template.value) return;
    try {
      editor.setData(await certificateMappingService.loadTemplateContent(elements.template.value));
    } catch (error) {
      reportError(error);
    }
  });

  // Institute change: the entity tokens of that institute
  elements.institute.addEventListener('change', () => refreshTokens(elements.institute.value, { entityStyle: CHANGED_TOKEN_STYLE, manual: false }));

  // Choosing a token puts it into the editor
  [elements.single_token_type, elements.manual_entry_tokan].forEach((select) => {
    select.addEventListener('change', () => { if (select.value) editor.insertHtml(select.value); });
  });

  const read = () => ({
    institutionId: elements.institute.value,
    dynamicTemplateId: elements.template.value,
    certificateSize: elements.certificate_size.value,
    templateContent: editor.getData(),
  });

  // Puts a saved mapping into the form (edit page)
  function show(mapping) {
    elements.institute.value = mapping.institutionId || '';
    elements.template.value = mapping.dynamicTemplateId || '';
    elements.certificate_size.value = mapping.certificateSize || '';
    editor.setData(mapping.templateContent || '');
    enhanceSelectPickers(form);
  }

  return { editor, optionsReady, refreshTokens, read, show };
}
