import { admissionTypeService } from '../../../business/configurations/admissionTypeService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({
  service: admissionTypeService,
  noun: 'Admission Type',
  deletable: true,
  fields: [{ name: 'type', label: 'Label' }, { name: 'displayName', label: 'Display Name' }],
});
