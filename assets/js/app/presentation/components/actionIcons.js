import { createElement, h } from './dom.js';
import { enableTooltip } from './formPlugins.js';

// Icon link of a list row: <a class title data-bs-toggle="tooltip"><i class="mdi ... text-dark table-icon"></i></a> with its Bootstrap tooltip.
export function iconLink(className, title, iconClass, attributes) {
  const link = h('a', className, { ...attributes, 'data-bs-toggle': 'tooltip', 'data-bs-placement': 'top', title }, createElement('i', `mdi ${iconClass} text-dark table-icon`));
  enableTooltip(link);
  return link;
}
