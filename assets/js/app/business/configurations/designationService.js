import { createMasterService } from '../createMasterService.js';
import { designationApi } from '../../data/configurations/designationApi.js';

export const designationService = createMasterService(designationApi, [{ name: 'name', label: 'Designation' }]);
