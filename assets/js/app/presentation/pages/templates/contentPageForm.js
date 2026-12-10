import { contentPageService } from '../../../business/templates/contentPageService.js';
import { enhanceSelectPickers } from '../../components/formPlugins.js';
import { createRichTextEditor } from '../../components/richTextEditor.js';
import { fillSelectOptions } from '../../components/selectOptions.js';
import { reportError } from '../../components/reportError.js';

// "Autogenerate slug on Page keyup" of the Blade: the hidden page_slug follows the page name.
const slugOf = (name) => name.trim().toLowerCase().replace(/ /g, '-');

// Shared by the Add Content Page and Edit Content Page pages: the institute dropdown from the API, the rich text editor and the slug.
//   const content = initContentPageForm(form);   await content.optionsReady;   content.read()
export function initContentPageForm(form) {
  const { elements } = form;
  const editor = createRichTextEditor('page_content');

  const optionsReady = contentPageService.loadInstitutes().then((options) => {
    fillSelectOptions(elements.institute, options);
    enhanceSelectPickers(form);
  }).catch(reportError);

  elements.page_name.addEventListener('keyup', () => { elements.page_slug.value = slugOf(elements.page_name.value); });

  const read = () => ({
    instituteId: elements.institute.value,
    pageName: elements.page_name.value,
    pageOrder: elements.page_order.value,
    pageContent: editor.getData(),
  });

  return { editor, optionsReady, read };
}
