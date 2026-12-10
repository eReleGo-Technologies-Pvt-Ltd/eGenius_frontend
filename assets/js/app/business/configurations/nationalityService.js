import { createMasterService } from '../createMasterService.js';
import { nationalityApi } from '../../data/configurations/nationalityApi.js';

export const nationalityService = createMasterService(nationalityApi, [{ name: 'name', label: 'Nationality' }]);
