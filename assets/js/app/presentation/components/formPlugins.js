// The Blade pages use three jQuery plugins: bootstrap-datetimepicker (dates, DD/MM/YYYY), bootstrap-select (dropdowns) and jQuery UI autocomplete.
// Their files are loaded by the page (assets/vendor and the same CDN files as the Blade layout). This is the ONLY place that talks to jQuery.
// When a plugin is not loaded the plain <input> / <select> still work.
const DATE_PICKER_OPTIONS = { format: 'DD/MM/YYYY', widgetPositioning: { horizontal: 'auto', vertical: 'bottom' } };   // same options as the Blade

const jquery = () => window.jQuery || null;

// options (optional): { format } replaces the date format (a page with date-time pickers), { selector } the inputs to start (default '.datepicker').
// A month picker (the dashboard's) also passes { viewMode: 'months', defaultToday: true, onChange }: viewMode is the picker's start view,
// defaultToday fills the input with today (needs moment, which the picker needs anyway) and onChange(text) is called with the chosen date in
// 'format' each time the user picks one (the picker's dp.change; it is not called for the default or when the input is cleared).
export function enhanceDatePickers(container, { format = DATE_PICKER_OPTIONS.format, selector = '.datepicker', viewMode, defaultToday = false, onChange } = {}) {
  const $ = jquery();
  if (!$ || !$.fn.datetimepicker) return;
  const options = { ...DATE_PICKER_OPTIONS, format };
  if (viewMode) options.viewMode = viewMode;
  if (defaultToday && window.moment) options.defaultDate = window.moment();
  const pickers = $(container).find(selector);
  pickers.datetimepicker(options);
  if (onChange) pickers.on('dp.change', (event) => { if (event.date) onChange(event.date.format(format)); });
}

// Empties a date picker started by enhanceDatePickers (the Blade's $(input).val('').data('DateTimePicker').clear()); onChange is not called.
export function clearDatePicker(input) {
  const $ = jquery();
  const picker = $ && $.fn.datetimepicker ? $(input).data('DateTimePicker') : null;
  if (picker) picker.clear();
  input.value = '';
}

// Subject search box of the Blade (jQuery UI autocomplete, 2 characters before it searches).
//   enhanceAutocomplete(input, { search: async (term) => [{ label, value, id }], onSelect: (item) => {}, minLength })
// minLength (optional): characters typed before it searches (default 2; the Create Superadmin pincode box uses 3, like its Blade).
const AUTOCOMPLETE_MIN_LENGTH = 2;

export function enhanceAutocomplete(input, { search, onSelect, minLength = AUTOCOMPLETE_MIN_LENGTH }) {
  const $ = jquery();
  if (!$ || !$.fn.autocomplete) return;
  $(input).autocomplete({
    source: (request, respond) => search(request.term).then(respond, () => respond([])),
    autoFocus: true,
    minLength,
    select: (event, ui) => onSelect(ui.item),
  });
}

// Bootstrap 5 tooltip of an icon link (the Blade calls $('[data-bs-toggle="tooltip"]').tooltip()).
// options (optional): Bootstrap Tooltip options, e.g. { trigger: 'focus', title: 'text' } for a hint shown while an input has focus.
export function enableTooltip(element, options = {}) {
  if (window.bootstrap && window.bootstrap.Tooltip) window.bootstrap.Tooltip.getOrCreateInstance(element, options);
}

// Dropify boxes of the Blade's file inputs (jQuery plugin from the same CDN file as the Blade layout; its options come from the input's data-* attributes).
// Without the plugin the plain file input still works.
export function enhanceFileInputs(container) {
  const $ = jquery();
  if ($ && $.fn.dropify) $(container).find('input[type="file"]').dropify();
}

// Turns the .selectpicker selects of a container into bootstrap-select dropdowns (new rows) or redraws them (options or value changed).
export function enhanceSelectPickers(container) {
  const $ = jquery();
  if ($ && $.fn.selectpicker) $(container).find('.selectpicker').selectpicker().selectpicker('refresh');
}

// Redraws a bootstrap-select dropdown after its options or choice were changed in code (no change event is fired).
export function refreshSelectPicker(select) {
  const $ = jquery();
  if ($ && $.fn.selectpicker) $(select).selectpicker('refresh');
}

// Chooses the options with these values in a multiple select (all others are cleared) and redraws the dropdown; no change event is fired.
export function setSelectPickerValues(select, values) {
  [...select.options].forEach((option) => { option.selected = values.includes(option.value); });
  refreshSelectPicker(select);
}

// Calls handler() when the USER changes the choice of a select: bootstrap-select's 'changed.bs.select' (the Blade's handler), or the plain 'change'
// event when the plugin is not loaded. Choices made in code (setSelectPickerValues) do not call it.
export function onSelectPickerChange(select, handler) {
  const $ = jquery();
  if ($ && $.fn.selectpicker) $(select).on('changed.bs.select', handler);
  else select.addEventListener('change', handler);
}

// Sets the choice of a select, also when bootstrap-select has (or has not yet) been started on it: its own 'val' API redraws the button text.
// An empty value leaves the select showing its title (no choice).
export function setSelectPickerValue(select, value) {
  select.value = value;
  if (!value) select.selectedIndex = -1;
  const $ = jquery();
  if ($ && $.fn.selectpicker) $(select).selectpicker('val', value || '');
}
