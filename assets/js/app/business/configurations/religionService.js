import { createMasterService } from '../createMasterService.js';
import { religionApi } from '../../data/configurations/religionApi.js';

export const religionService = createMasterService(religionApi, [{ name: 'name', label: 'Religion' }]);
