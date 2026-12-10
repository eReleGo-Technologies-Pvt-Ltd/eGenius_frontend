import { dynamicTemplateService } from '../../../business/templates/dynamicTemplateService.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { createRichTextEditor } from '../../components/richTextEditor.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { reportError } from '../../components/reportError.js';

// Shared by the Add Template and Edit Template pages: the category / subcategory dropdowns and the rich text editor.
//   const template = initDynamicTemplateForm(form);   await template.optionsReady;   template.read()   template.show(record)
export function initDynamicTemplateForm(form) {
  const { elements } = form;
  const editor = createRichTextEditor('template_content');

  // The subcategories of a category (the Blade replaces the whole list when the category changes)
  async function loadSubcategories(categoryId) {
    const options = categoryId ? await dynamicTemplateService.loadSubcategories(categoryId) : [];
    elements.template_subcategory.replaceChildren();
    fillSelectOptions(elements.template_subcategory, options);
    enhanceSelectPickers(form);
  }

  const optionsReady = dynamicTemplateService.loadCategories()
    .then((options) => { fillSelectOptions(elements.template_category, options); enhanceSelectPickers(form); })
    .catch(reportError);

  elements.template_category.addEventListener('change', () => loadSubcategories(elements.template_category.value).catch(reportError));

  const read = () => ({
    categoryId: elements.template_category.value,
    subcategoryId: elements.template_subcategory.value,
    templateName: elements.template_name.value,
    templateContent: editor.getData(),
  });

  // Puts a saved template into the form (edit page): its subcategories are loaded first so the saved one can be selected
  async function show(template) {
    elements.template_category.value = template.categoryId || '';
    await loadSubcategories(template.categoryId);
    elements.template_subcategory.value = template.subcategoryId || '';
    elements.template_name.value = template.templateName || '';
    editor.setData(template.templateContent || '');
    enhanceSelectPickers(form);
  }

  return { editor, optionsReady, read, show };
}
