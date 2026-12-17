import { designationService } from '../../../business/configurations/designationService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: designationService, noun: 'Designation', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Designation', capitalize: true }], deletable: true });
