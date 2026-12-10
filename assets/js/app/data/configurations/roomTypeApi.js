import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/room-types/etpl (list, get, create, update, remove)
export const roomTypeApi = createResourceApi(ENDPOINTS.ROOM_TYPE.BASE);
