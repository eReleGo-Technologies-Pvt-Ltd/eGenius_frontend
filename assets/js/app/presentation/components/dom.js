// Tiny DOM helpers shared by every component. Text is always set with textContent (never innerHTML), so server data cannot inject markup.

export function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null && text !== '') element.textContent = text;
  return element;
}

// createElement + attributes + children:  h('a', 'nav-link', { href: '#' }, child1, 'text')
export function h(tag, className, attributes = {}, ...children) {
  const element = createElement(tag, className);
  Object.entries(attributes).forEach(([name, value]) => {
    if (value === false || value === null || value === undefined) return;
    element.setAttribute(name, value === true ? '' : value);
  });
  children.flat().forEach((child) => {
    if (child === null || child === undefined || child === false) return;
    element.append(child instanceof Node ? child : document.createTextNode(String(child)));
  });
  return element;
}
