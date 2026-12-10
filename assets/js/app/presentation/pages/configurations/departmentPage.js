import { departmentService } from '../../../business/configurations/departmentService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: departmentService, noun: 'Department', fields: [{ name: 'name', label: 'Department', capitalize: true }], deletable: true });
