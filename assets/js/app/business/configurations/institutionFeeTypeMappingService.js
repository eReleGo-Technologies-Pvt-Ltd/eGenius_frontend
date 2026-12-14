import { createCrudService } from '../createCrudService.js';
import { institutionFeeTypeMappingApi } from '../../data/configurations/institutionFeeTypeMappingApi.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';

const toOption = ({ id, name }) => ({ value: id, label: name });

// Swagger: FeeTypeMappingRequest { institutionId (required), feeTypeIds: string[] (required, at least one) }
const crud = createCrudService(institutionFeeTypeMappingApi, {
  validate: ({ institutionId, feeTypeIds }) => {
    if (!institutionId) return 'Institute is required.';
    if (!feeTypeIds || !feeTypeIds.length) return 'Fee Type is required.';
    return null;
  },
  toPayload: ({ institutionId, feeTypeIds }) => ({ institutionId, feeTypeIds }),
});

export const institutionFeeTypeMappingService = {
  list: crud.list,
  create: crud.create,
  remove: crud.remove,
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(toOption),
  loadFeeTypes: async () => (await institutionFeeTypeMappingApi.feeTypes()).map(toOption),
};
