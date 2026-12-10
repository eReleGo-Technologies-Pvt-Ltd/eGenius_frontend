import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/sender-entities/etpl (list, get, create { rows: [...] }, update, remove; deleted / restore / restore-all exist but the Blade has none)
export const senderEntityApi = createResourceApi(ENDPOINTS.SENDER_ENTITY.BASE);
