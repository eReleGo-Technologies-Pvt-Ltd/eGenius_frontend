import { departmentService } from '../../../business/configurations/departmentService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: departmentService, noun: 'Department', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Department', capitalize: true }], deletable: true });
