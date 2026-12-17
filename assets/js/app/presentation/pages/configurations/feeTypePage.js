import { feeTypeService } from '../../../business/configurations/feeTypeService.js';
import { initMasterPage } from '../../components/masterPage.js';

// The Blade lists the name with PHP ucwords (capitalize) and keeps the ids in added rows.
initMasterPage({
  service: feeTypeService,
  noun: 'Fee Type', columnWidths: [5, 80, 15],
  deletable: true,
  keepRowIds: true,
  idInputName: 'fee_type_id',
  fields: [{ name: 'name', label: 'Fee Type', capitalize: true, inputName: 'feeType[]', editInputName: 'feeType' }],
});
