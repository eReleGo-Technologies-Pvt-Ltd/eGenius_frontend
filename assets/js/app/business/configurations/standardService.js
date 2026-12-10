import { createMasterService } from '../createMasterService.js';
import { standardApi } from '../../data/configurations/standardApi.js';

export const standardService = createMasterService(standardApi, [{ name: 'name', label: 'Standard' }]);
