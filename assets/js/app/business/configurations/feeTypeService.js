import { createMasterService } from '../createMasterService.js';
import { feeTypeApi } from '../../data/configurations/feeTypeApi.js';

// Swagger: FeeTypeRequest { name } (at most 255 characters); ONE POST { names: [...] } creates every row.
export const feeTypeService = createMasterService(feeTypeApi, [{ name: 'name', label: 'Fee Type' }], {
  createBatch: (rows) => ({ names: rows.map(({ name }) => name) }),
});
