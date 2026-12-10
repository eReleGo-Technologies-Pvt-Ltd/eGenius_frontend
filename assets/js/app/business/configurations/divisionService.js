import { createMasterService } from '../createMasterService.js';
import { divisionApi } from '../../data/configurations/divisionApi.js';

export const divisionService = createMasterService(divisionApi, [{ name: 'name', label: 'Division' }]);
