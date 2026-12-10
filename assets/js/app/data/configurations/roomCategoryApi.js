import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/room-categories/etpl (list, get, create, update, remove)
export const roomCategoryApi = createResourceApi(ENDPOINTS.ROOM_CATEGORY.BASE);
