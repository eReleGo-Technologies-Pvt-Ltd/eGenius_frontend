import { religionService } from '../../../business/configurations/religionService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: religionService, noun: 'Religion', fields: [{ name: 'name', label: 'Religion', capitalize: true }], deletable: true });
