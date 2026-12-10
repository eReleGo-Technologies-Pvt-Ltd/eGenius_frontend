import { createMasterService } from '../createMasterService.js';
import { staffSubCategoryApi } from '../../data/configurations/staffSubCategoryApi.js';

const fields = [
  { name: 'staffCategoryId', label: 'Staff Category', kind: 'select' },
  { name: 'name', label: 'Staff Subcategory' },
];
const toPayload = ({ staffCategoryId, name }) => ({ staffCategoryId, name });

// Swagger: StaffSubCategoryRequest { staffCategoryId, name }, one record per POST
export const staffSubCategoryService = createMasterService(staffSubCategoryApi, fields, {
  toCreatePayload: toPayload,
  toUpdatePayload: toPayload,
  optionLoaders: { staffCategoryId: async () => (await staffSubCategoryApi.staffCategories()).map(({ id, name }) => ({ value: id, label: name })) },
});
