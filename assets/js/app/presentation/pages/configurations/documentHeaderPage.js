import { documentHeaderService } from '../../../business/configurations/documentHeaderService.js';
import { initMasterPage } from '../../components/masterPage.js';

// The Blade's add rows are named documentHeader[]; its edit panel uses documentHeader and its list shows the name with ucwords().
initMasterPage({
  service: documentHeaderService,
  noun: 'Document Header', columnWidths: [5, 80, 15],
  deletable: true,
  fields: [{ name: 'name', inputName: 'documentHeader[]', editInputName: 'documentHeader', label: 'Document Header', capitalize: true }],
  keepRowIds: true,
  idInputName: 'document_header_id',
});
