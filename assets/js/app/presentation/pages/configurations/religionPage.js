import { religionService } from '../../../business/configurations/religionService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: religionService, noun: 'Religion', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Religion', capitalize: true }], deletable: true });
