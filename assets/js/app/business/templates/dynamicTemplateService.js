import { createCrudService } from '../createCrudService.js';
import { dynamicTemplateApi } from '../../data/templates/dynamicTemplateApi.js';
import { templateOptionApi } from '../../data/templateOptionApi.js';

const MAX_ID_LENGTH = 36;                    // Swagger: categoryId, subcategoryId
const MAX_NAME_LENGTH = 255;                 // Swagger: templateName
const MAX_CONTENT_LENGTH = 65535;            // Swagger: templateContent

const fieldRules = [
  ['categoryId', 'Template Category', MAX_ID_LENGTH],
  ['subcategoryId', 'Template Subcategory', MAX_ID_LENGTH],
  ['templateName', 'Template Name', MAX_NAME_LENGTH],
  ['templateContent', 'Template Content', MAX_CONTENT_LENGTH],
];

// values: { categoryId, subcategoryId, templateName, templateContent }
function validate(values) {
  for (const [name, label, maxLength] of fieldRules) {
    if (!values[name]) return `${label} is required.`;
    if (values[name].length > maxLength) return `${label} can have at most ${maxLength} characters.`;
  }
  return null;
}

const trimmed = (values) => Object.fromEntries(fieldRules.map(([name]) => [name, String(values[name] || '').trim()]));

// Swagger: the same body for create and update
const crud = createCrudService(dynamicTemplateApi, { validate, toPayload: (values) => values });

const toOptions = (items) => items.map(({ id, name, label }) => ({ value: id, label: name || label }));    // `name` is the display name

export const dynamicTemplateService = {
  list: (params) => crud.list(params),
  get: (id) => crud.get(id),
  create: (values) => crud.create(trimmed(values)),
  update: (id, values) => crud.update(id, trimmed(values)),
  remove: (id) => crud.remove(id),
  loadCategories: async () => toOptions(await templateOptionApi.categories()),
  loadSubcategories: async (categoryId) => toOptions(await templateOptionApi.subcategories(categoryId)),
};
