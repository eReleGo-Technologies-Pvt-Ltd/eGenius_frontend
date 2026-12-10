import { createMasterService } from '../createMasterService.js';
import { casteCategoryApi } from '../../data/configurations/casteCategoryApi.js';

export const casteCategoryService = createMasterService(casteCategoryApi, [{ name: 'name', label: 'Caste Category' }]);
