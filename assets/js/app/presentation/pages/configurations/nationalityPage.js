import { nationalityService } from '../../../business/configurations/nationalityService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: nationalityService, noun: 'Nationality', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Nationality', capitalize: true }], deletable: true });
