import { roomTypeService } from '../../../business/configurations/roomTypeService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: roomTypeService, noun: 'Room Type', columnWidths: [5, 80, 15], fields: [{ name: 'roomType', label: 'Room Type', capitalize: true }], deletable: true });
