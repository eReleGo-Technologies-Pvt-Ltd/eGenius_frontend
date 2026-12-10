import { roomTypeService } from '../../../business/configurations/roomTypeService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: roomTypeService, noun: 'Room Type', fields: [{ name: 'roomType', label: 'Room Type', capitalize: true }], deletable: true });
