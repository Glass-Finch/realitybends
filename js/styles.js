/* Rules written at run time go through one stylesheet object, so the page never needs a style attribute.
   Browsers without constructable stylesheets fall back to setting the custom property on the element, which the security header also allows. */
const canAdopt = typeof CSSStyleSheet === 'function' && 'adoptedStyleSheets' in document;
const sheet = canAdopt ? new CSSStyleSheet() : null;
if (sheet) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

const rules = new Map();

export function setRule(selector, body) {
  if (!sheet) return;
  if (!body) rules.delete(selector);
  else rules.set(selector, selector + '{' + body + '}');
  sheet.replaceSync([...rules.values()].join('\n'));
}

// The world's color. Written strongly enough to beat the fractured palette, the way the old inline value did.
let era = '';
export const eraColor = () => era;
export function setEraColor(color) {
  era = color || '';
  if (sheet) setRule(':root:root:root', era ? '--era:' + era : '');
  else if (era) document.documentElement.style.setProperty('--era', era);
  else document.documentElement.style.removeProperty('--era');
}
