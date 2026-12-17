import { standardService } from '../../../business/configurations/standardService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: standardService, noun: 'Standard', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Standard', capitalize: true }], deletable: true });
