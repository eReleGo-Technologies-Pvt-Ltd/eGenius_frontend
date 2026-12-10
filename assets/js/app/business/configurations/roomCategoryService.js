import { createMasterService } from '../createMasterService.js';
import { roomCategoryApi } from '../../data/configurations/roomCategoryApi.js';

export const roomCategoryService = createMasterService(roomCategoryApi, [{ name: 'category', label: 'Room Category' }]);
