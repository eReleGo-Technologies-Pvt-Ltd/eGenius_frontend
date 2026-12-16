import { casteCategoryService } from '../../../business/configurations/casteCategoryService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: casteCategoryService, noun: 'Caste Category', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Caste Category', capitalize: true }], deletable: true });
