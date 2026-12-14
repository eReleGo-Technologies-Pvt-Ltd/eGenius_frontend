import { api } from '../../core/httpClient.js';
import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/institution-fee-type-mappings/etpl (GET page, POST { institutionId, feeTypeIds[] }, DELETE /{id}) and
// GET .../fee-types ([{ id, name }]) for the fee type dropdown. The institute dropdown is in institutionOptionApi.js.
// (PUT, deleted and restore exist in the Swagger, but the Blade has no screen for them: its edit pencil is commented out.)
export const institutionFeeTypeMappingApi = createResourceApi(ENDPOINTS.INSTITUTION_FEE_TYPE_MAPPING.BASE, {
  feeTypes: () => api.get(ENDPOINTS.INSTITUTION_FEE_TYPE_MAPPING.FEE_TYPES),
});
