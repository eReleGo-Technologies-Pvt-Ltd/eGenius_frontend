import { casteCategoryService } from '../../../business/configurations/casteCategoryService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: casteCategoryService, noun: 'Caste Category', fields: [{ name: 'name', label: 'Caste Category', capitalize: true }], deletable: true });
