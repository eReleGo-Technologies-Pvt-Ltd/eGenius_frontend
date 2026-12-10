import { designationService } from '../../../business/configurations/designationService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: designationService, noun: 'Designation', fields: [{ name: 'name', label: 'Designation', capitalize: true }], deletable: true });
