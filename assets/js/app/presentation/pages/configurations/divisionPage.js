import { divisionService } from '../../../business/configurations/divisionService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: divisionService, noun: 'Division', fields: [{ name: 'name', label: 'Division', capitalize: true, lettersOnlyOnEdit: true }], deletable: true });
