import { nationalityService } from '../../../business/configurations/nationalityService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: nationalityService, noun: 'Nationality', fields: [{ name: 'name', label: 'Nationality', capitalize: true }], deletable: true });
