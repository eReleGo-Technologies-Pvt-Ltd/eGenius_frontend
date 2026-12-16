import { bloodGroupService } from '../../../business/configurations/bloodGroupService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: bloodGroupService, noun: 'Blood Group', columnWidths: [5, 80, 15], fields: [{ name: 'name', label: 'Blood Group', capitalize: true }], deletable: true });
