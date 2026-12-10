import { ApiError } from '../../core/errors.js';
import { createMasterService } from '../createMasterService.js';
import { feeHeadingApi } from '../../data/configurations/feeHeadingApi.js';

const MAX_LENGTH = 255;                        // Swagger: FeeHeadingCreateRequest.names[] maxLength
const NAME_SEPARATOR = ',';                    // the Blade: "The Fee Heading should be comma separated" (the controller explodes on ",")
const noun = 'Fee Heading';

// "names" is the Blade's one text input; the other fields are the same as the edit form's. Swagger: FeeHeadingRequest { name } (the category stays).
const baseService = createMasterService(feeHeadingApi, [{ name: 'name', label: noun }], {
  optionLoaders: { feeCategoryId: async () => (await feeHeadingApi.categories()).map(({ id, name }) => ({ value: id, label: name })) },
});

const splitNames = (text) => String(text || '').split(NAME_SEPARATOR).map((name) => name.trim()).filter(Boolean);

// Swagger: ONE POST { feeCategoryId, names: [...] } adds one or more headings to one category. values = [{ feeCategoryId, names: 'A,B' }] (one form row).
async function createMany(valuesList) {
  const { feeCategoryId, names: text } = valuesList[0] || {};
  const names = splitNames(text);
  const fail = (message) => ({ created: 0, failed: [{ row: 1, message }], messages: [] });
  if (!feeCategoryId) return fail('Fee Category is required.');
  if (!names.length) return fail(`${noun} is required.`);
  if (names.some((name) => name.length > MAX_LENGTH)) return fail(`${noun} can have at most ${MAX_LENGTH} characters.`);
  try {
    const { message } = (await feeHeadingApi.create({ feeCategoryId, names })) || {};
    return { created: names.length, failed: [], messages: [], message };      // message: the server's one answer for all headings
  } catch (error) {
    if (error instanceof ApiError) return { created: 0, failed: [{ row: 1, message: error.message, status: error.status }], messages: [] };
    throw error;
  }
}

export const feeHeadingService = { ...baseService, createMany };
