import { standardYearService } from '../../../business/configurations/standardYearService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: standardYearService, noun: 'Standard Year', columnWidths: [5, 85, 10], fields: [{ name: 'name', label: 'Standard Year', capitalize: true }], deletable: true });
