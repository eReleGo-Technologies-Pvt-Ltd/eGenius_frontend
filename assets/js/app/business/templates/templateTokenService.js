import { templateTokenApi } from '../../data/templates/templateTokenApi.js';

const capitalizeFirst = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);
const FEE_CATEGORY_PREFIX = 'total_category_';
const FEE_CATEGORY_NAME_PREFIX = 'fee_category_name_';

// One entry of the "Select Variables" dropdown: { value (inserted into the editor, [#name#] like the Blade), text (the option text), badge, rest (the
// option shows the coloured badge followed by "- rest") }.
const entry = (name, text, badge, rest) => ({ value: `[#${name}#]`, text, badge, rest });

const firstOfEach = (items, keyOf) => {
  const seen = new Set();
  return items.filter((item) => { const key = keyOf(item); if (seen.has(key)) return false; seen.add(key); return true; });
};

// Same list the Blade builds: module tokens, then fee heading tokens, fee category tokens and fee category totals.
// TODO(UNVERIFIED): the Blade built the fee tokens from its own tables; confirm with the Java team that `token` + `id` give the same [#name__id#] values.
export async function loadTemplateTokenOptions(moduleLabel, instituteId) {
  const params = instituteId ? { module: moduleLabel, instituteId } : { module: moduleLabel };
  const { modules = [], feeCategories = [], feeHeadings = [] } = (await templateTokenApi.tokens(params)) || {};
  const moduleTokens = modules.flatMap(({ module, tokens }) => tokens.map((token) => {
    const moduleName = capitalizeFirst(module);
    return entry(token, `${moduleName} - ${token}`, moduleName, token);
  }));
  const headings = firstOfEach(feeHeadings, ({ token, id }) => `${token}__${id}`)
    .map(({ token, id }) => entry(`${token}__${id}`, `Fee Headings Token - ${token}`, 'Fee Heading', token));
  const categoryNames = firstOfEach(feeCategories.map(({ token }) => token.trim().replace(FEE_CATEGORY_PREFIX, FEE_CATEGORY_NAME_PREFIX)), (name) => name)
    .map((name) => entry(name, `Fee Category Token - ${name}`, 'Fee Category', name));
  const categoryTotals = firstOfEach(feeCategories, ({ token, id }) => `${token}__${id}`)
    .map(({ token, id }) => entry(`${token}__${id}`, `Fee Category Token - ${token}`, 'Fee Category Total', token));
  return [...moduleTokens, ...headings, ...categoryNames, ...categoryTotals];
}
