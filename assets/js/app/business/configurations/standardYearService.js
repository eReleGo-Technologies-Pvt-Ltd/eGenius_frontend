import { createMasterService } from '../createMasterService.js';
import { standardYearApi } from '../../data/configurations/standardYearApi.js';

export const standardYearService = createMasterService(standardYearApi, [{ name: 'name', label: 'Standard Year' }]);
