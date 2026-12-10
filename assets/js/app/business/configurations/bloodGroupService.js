import { createMasterService } from '../createMasterService.js';
import { bloodGroupApi } from '../../data/configurations/bloodGroupApi.js';

export const bloodGroupService = createMasterService(bloodGroupApi, [{ name: 'name', label: 'Blood Group' }]);
