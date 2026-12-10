import { createMasterService } from '../createMasterService.js';
import { roomTypeApi } from '../../data/configurations/roomTypeApi.js';

export const roomTypeService = createMasterService(roomTypeApi, [{ name: 'roomType', label: 'Room Type' }]);
