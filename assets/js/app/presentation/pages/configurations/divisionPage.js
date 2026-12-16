import { divisionService } from '../../../business/configurations/divisionService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: divisionService, noun: 'Division', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Division', capitalize: true, lettersOnlyOnEdit: true }], deletable: true });
