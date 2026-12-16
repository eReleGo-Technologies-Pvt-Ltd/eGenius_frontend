import { roomCategoryService } from '../../../business/configurations/roomCategoryService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: roomCategoryService, noun: 'Room Category', columnWidths: [5, 80, 15], fields: [{ name: 'category', label: 'Room Category', capitalize: true }], deletable: true });
