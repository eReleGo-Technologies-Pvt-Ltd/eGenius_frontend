import { feeCategoryLabelService } from '../../../business/configurations/feeCategoryLabelService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({ service: feeCategoryLabelService, noun: 'Fee Category Label', columnWidths: [5, 80, 15], fields: [{ name: 'label', label: 'Label', capitalize: true }], deletable: true });
