import { createMasterService } from '../createMasterService.js';
import { feeCategoryApi } from '../../data/configurations/feeCategoryApi.js';

const fields = [
  { name: 'labelId', label: 'Fee Category Label', kind: 'select' },
  { name: 'name', label: 'Fee Category' },
];

// Swagger: FeeCategoryRequest { labelId, name } (name at most 255 characters); ONE POST { categories: [...] } creates every row.
export const feeCategoryService = createMasterService(feeCategoryApi, fields, {
  createBatch: (rows) => ({ categories: rows }),
  optionLoaders: { labelId: async () => (await feeCategoryApi.labels()).map(({ id, label }) => ({ value: id, label })) },
});
