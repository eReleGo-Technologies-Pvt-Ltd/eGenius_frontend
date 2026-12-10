import { standardYearService } from '../../../business/configurations/standardYearService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: standardYearService, noun: 'Standard Year', fields: [{ name: 'name', label: 'Standard Year', capitalize: true }], deletable: true });
