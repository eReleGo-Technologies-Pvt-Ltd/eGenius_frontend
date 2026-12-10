import { createMasterService } from '../createMasterService.js';
import { departmentApi } from '../../data/configurations/departmentApi.js';

export const departmentService = createMasterService(departmentApi, [{ name: 'name', label: 'Department' }]);
