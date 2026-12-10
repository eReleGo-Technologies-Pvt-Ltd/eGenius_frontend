import { createMasterService } from '../createMasterService.js';
import { admissionTypeApi } from '../../data/configurations/admissionTypeApi.js';

// Swagger: AdmissionTypeRequest { type, displayName }, both required. The Blade calls them "Label" and "Display Name".
export const admissionTypeService = createMasterService(admissionTypeApi, [
  { name: 'type', label: 'Label' },
  { name: 'displayName', label: 'Display Name' },
]);
