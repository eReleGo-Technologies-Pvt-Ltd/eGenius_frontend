// The CKEditor 4 box of the template pages (the Blade layout loads CKEditor from the CDN; this file is the only place that talks to it).
// Without CKEditor the plain <textarea> still works.
//   const editor = createRichTextEditor('template_description');   editor.insertHtml('[#name#]');   editor.setReadOnly(true);
const TOOLBAR = [
  { name: 'document', groups: ['mode', 'document', 'doctools'], items: ['Source', '-', 'NewPage', 'Preview', '-', 'Templates'] },
  { name: 'clipboard', groups: ['clipboard', 'undo'], items: ['Cut', 'Copy', 'Paste', 'PasteText', 'PasteFromWord', '-', 'Undo', 'Redo'] },
  { name: 'editing', groups: ['find', 'selection', 'spellchecker'], items: ['Find', 'Replace', '-', 'SelectAll', '-', 'Scayt'] },
  { name: 'forms', items: ['Form', 'Checkbox', 'Radio', 'TextField', 'Textarea', 'Select', 'Button', 'ImageButton', 'HiddenField'] },
  '/',
  { name: 'basicstyles', groups: ['basicstyles', 'cleanup'], items: ['Bold', 'Italic', 'Underline', 'Strike', 'Subscript', 'Superscript', '-', 'RemoveFormat'] },
  { name: 'paragraph', groups: ['list', 'indent', 'blocks', 'align', 'bidi'], items: ['NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'Blockquote', 'CreateDiv', '-', 'JustifyLeft', 'JustifyCenter', 'JustifyRight', 'JustifyBlock', '-', 'BidiLtr', 'BidiRtl', 'Language'] },
  { name: 'links', items: ['Link', 'Unlink', 'Anchor'] },
  { name: 'insert', items: ['Image', 'Flash', 'Table', 'HorizontalRule', 'Smiley', 'SpecialChar', 'PageBreak', 'Iframe'] },
  '/',
  { name: 'styles', items: ['Styles', 'Format', 'Font', 'FontSize'] },
  { name: 'colors', items: ['TextColor', 'BGColor'] },
  { name: 'tools', items: ['ShowBlocks'] },
  { name: 'others', items: ['-'] },
  { name: 'about', items: ['About'] },
];

// Options: height / resize (the email template editor is 250px high and resizable, like the Blade).
export function createRichTextEditor(textareaId, { height = null, resize = null } = {}) {
  const textarea = document.getElementById(textareaId);
  const ckeditor = window.CKEDITOR || null;
  const instance = ckeditor ? ckeditor.replace(textareaId, { versionCheck: false, toolbar: TOOLBAR, ...(height ? { height } : {}), ...(resize === null ? {} : { resize_enabled: resize }) }) : null;
  if (instance) {
    // CKEditor drops the textarea's required attribute when it replaces it; the Blade puts it back on instanceReady ($('form textarea').attr('required', '')).
    if (textarea.hasAttribute('data-parsley-required')) instance.on('instanceReady', () => textarea.setAttribute('required', ''));
    instance.on('change', () => {                                       // the textarea always holds the typed HTML (the form reads it)
      instance.updateElement();
      textarea.dispatchEvent(new Event('input', { bubbles: true }));    // lets the form re-check a "This value is required." message
    });
  }

  // CKEditor builds its editing area asynchronously: calls made before it is ready run when it is.
  const whenReady = (action) => (instance.status === 'ready' ? action() : instance.once('instanceReady', action));

  return {
    getData: () => (instance ? instance.getData() : textarea.value),
    setData: (html) => { if (instance) whenReady(() => instance.setData(html)); else textarea.value = html; },
    insertHtml: (html) => { if (instance) instance.insertHtml(html); else textarea.value += html; },
    setReadOnly: (readOnly) => { if (instance) whenReady(() => instance.setReadOnly(readOnly)); else textarea.readOnly = readOnly; },
  };
}
