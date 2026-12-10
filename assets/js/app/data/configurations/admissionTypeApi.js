import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/admission-types/etpl (list, get, create, update, remove)
export const admissionTypeApi = createResourceApi(ENDPOINTS.ADMISSION_TYPE.BASE);
