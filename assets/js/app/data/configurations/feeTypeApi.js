import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/fee-types/etpl (list, get, create { names: [...] }, update { name }, remove)
export const feeTypeApi = createResourceApi(ENDPOINTS.FEE_TYPE.BASE);
