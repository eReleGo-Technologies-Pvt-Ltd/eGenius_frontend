import { createMasterService } from '../createMasterService.js';
import { templateSubcategoryApi } from '../../data/templates/templateSubcategoryApi.js';

const fields = [
  { name: 'categoryId', label: 'Template Category', kind: 'select' },
  { name: 'label', label: 'Label' },
  { name: 'displayName', label: 'Display Name' },
];
const toPayload = ({ categoryId, label, displayName }) => ({ categoryId, label, displayName });

// Swagger: SubcategoryInput { categoryId, label, displayName }; POST takes { rows: [...] } (at most 50), so all rows are saved in one call.
// TODO(UNVERIFIED): the category dropdown shows `name` (the Blade shows display_name); confirm which Labeled field holds the display name.
const masterService = createMasterService(templateSubcategoryApi, fields, {
  toCreatePayload: toPayload,
  toUpdatePayload: toPayload,
  createBatch: (rows) => ({ rows }),
  batchCounts: (result) => ({ inserted: (result && result.created) || 0, existing: (result && result.duplicates) || 0 }),
  optionLoaders: { categoryId: async () => (await templateSubcategoryApi.categories()).map(({ id, name, label }) => ({ value: id, label: name || label })) },
});

// The shared master service has no deleted / restore calls; they are added here for the Deleted Records page.
export const templateSubcategoryService = {
  ...masterService,
  deleted: (params) => templateSubcategoryApi.deleted(params),
  restore: (id) => templateSubcategoryApi.restore(id),
  restoreAll: () => templateSubcategoryApi.restoreAll(),
};
