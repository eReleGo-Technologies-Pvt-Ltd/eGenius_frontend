import { createCrudService } from './createCrudService.js';
import { createManySequentially } from './createManySequentially.js';
import { toApiDate } from '../core/dateUtils.js';

const MAX_LENGTH = 255;            // Swagger: the usual maxLength of a request text (a field can set its own maxLength)
const keepValues = (values) => values;
const CONFLICT_STATUS = 409;      // an "already exists" answer (the page shows it as a warning)

// Service for the simple masters (Religion, Roles, Subjects, ...). Field kinds:
//   text (default): required, at most 255 characters      date: required, typed as DD/MM/YYYY and sent as yyyy-MM-dd (the API format)
//   select / choice: required (select = options from the API through optionLoaders, choice = fixed options in the HTML)
//   const religionService = createMasterService(religionApi, [{ name: 'name', label: 'Religion' }]);
// A field can also set optional: true (may be empty; an empty value is not sent) and maxLength.
// Options: updateFields (when the edit form has fewer fields), toCreatePayload / toUpdatePayload (reshape the values for the API),
// createBatch (when the API takes all rows in one call: values[] -> request body), batchCounts (reads { inserted, existing } from that call's data:
// rows that already exist are reported as an "already exists" warning with the server's text, or with existingMessage(existing) when the page sets it), optionLoaders ({ fieldName: async () => [{ value, label }] }).
export function createMasterService(resourceApi, fields, {
  updateFields = fields, toCreatePayload = keepValues, toUpdatePayload = keepValues, createBatch = null, batchCounts = null, existingMessage = null, optionLoaders = {},
} = {}) {
  const normalizer = (fieldList) => (values) => Object.fromEntries(fieldList
    .map(({ name }) => [name, String(values[name] || '').trim()])
    .filter(([name, value]) => value || !fieldList.find((field) => field.name === name).optional));   // an empty optional value is not sent

  const validator = (fieldList) => (values) => {
    for (const { name, label, kind = 'text', optional = false, maxLength = MAX_LENGTH } of fieldList) {
      if (!values[name] && optional) continue;
      if (!values[name]) return `${label} is required.`;
      if (kind === 'text' && values[name].length > maxLength) return `${label} can have at most ${maxLength} characters.`;
      if (kind === 'date' && !toApiDate(values[name])) return `${label} must be a valid date (DD/MM/YYYY).`;
    }
    return null;
  };

  // Date fields are converted to the API format before the page-specific reshaping.
  const withApiDates = (fieldList, toPayload) => (values) => toPayload(Object.fromEntries(Object.entries(values).map(([name, value]) => {
    const isDate = fieldList.some((field) => field.name === name && field.kind === 'date');
    return [name, isDate ? toApiDate(value) : value];
  })));

  const normalizeCreate = normalizer(fields);
  const normalizeUpdate = normalizer(updateFields);
  const validateCreate = validator(fields);
  const createCrud = createCrudService(resourceApi, { validate: validateCreate, toPayload: withApiDates(fields, toCreatePayload) });
  const updateCrud = createCrudService(resourceApi, { validate: validator(updateFields), toPayload: withApiDates(updateFields, toUpdatePayload) });
  const create = (values) => createCrud.create(normalizeCreate(values));

  // All rows in one request: nothing is saved when any row is invalid or the server refuses the request.
  async function createInOneCall(valuesList) {
    const rows = valuesList.map(normalizeCreate);
    for (const [index, row] of rows.entries()) {
      const message = validateCreate(row);
      if (message) return { created: 0, failed: [{ row: index + 1, message }], messages: [] };
    }
    try {
      const { data, message } = (await resourceApi.create(createBatch(rows.map(withApiDates(fields, toCreatePayload))))) || {};
      const { inserted, existing } = batchCounts ? batchCounts(data) : { inserted: rows.length, existing: 0 };
      if (existing) return { created: inserted, failed: [{ message: existingMessage ? existingMessage(existing) : message, status: CONFLICT_STATUS }], messages: [] };
      return { created: inserted, failed: [], messages: [], message };
    } catch (error) {
      return { created: 0, failed: [{ message: error.message, status: error.status }], messages: [] };
    }
  }

  return {
    fields,
    list: (params) => createCrud.list(params),
    get: (id) => createCrud.get(id),
    create,
    update: (id, values) => updateCrud.update(id, normalizeUpdate(values)),
    remove: (id) => createCrud.remove(id),
    createMany: (valuesList) => (createBatch ? createInOneCall(valuesList) : createManySequentially(create, valuesList)),
    loadOptions: (fieldName) => optionLoaders[fieldName](),
  };
}
