import { h } from './dom.js';

// Puts [{ value, label }] into a <select> (text only, via textContent) and keeps the current choice.
// With no choice the select shows its title (selectedIndex -1), like the Blade's selectpicker.
export function fillSelectOptions(select, options) {
  const selectedValue = select.value;
  select.replaceChildren(...options.map(({ value, label }) => h('option', '', { value }, label)));
  select.value = selectedValue;
  if (!selectedValue) select.selectedIndex = -1;
}
