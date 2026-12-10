import { ApiError } from '../../core/errors.js';
import { createMasterService } from '../createMasterService.js';
import { feeCategoryLabelApi } from '../../data/configurations/feeCategoryLabelApi.js';

const baseService = createMasterService(feeCategoryLabelApi, [{ name: 'label', label: 'Fee Category Label' }]);
const MAX_LENGTH = 255;                               // Swagger: FeeCategoryLabelCreateRequest.labels[] maxLength

// Swagger: ONE call creates every label (`{ labels: [...] }`), unlike the other masters that create one record per call.
async function createMany(valuesList) {
  const labels = valuesList.map((values) => String(values.label || '').trim());
  const invalidIndex = labels.findIndex((text) => !text || text.length > MAX_LENGTH);
  if (invalidIndex !== -1) {
    throw new ApiError({ message: labels[invalidIndex] ? `Fee Category Label can have at most ${MAX_LENGTH} characters.` : 'Fee Category Label is required.', code: 'VALIDATION' });
  }
  try {
    const { message } = await feeCategoryLabelApi.create({ labels });
    return { created: labels.length, failed: [], messages: [], message };   // message: the server's one answer for all labels
  } catch (error) {
    return { created: 0, failed: [{ row: 1, message: error.message, status: error.status }], messages: [] };
  }
}

export const feeCategoryLabelService = { ...baseService, createMany };
