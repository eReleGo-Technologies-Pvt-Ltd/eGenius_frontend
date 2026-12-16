import { feeCategoryService } from '../../../business/configurations/feeCategoryService.js';
import { initMasterPage } from '../../components/masterPage.js';

// Add rows use the Blade's names (category_label[], feeCategory[]), the edit panel category_label / feeCategory; the Blade keeps the ids in added rows.
initMasterPage({
  service: feeCategoryService,
  noun: 'Fee Category', columnWidths: [5, 42, 43, 10], inMemory: true,
  deletable: true,
  keepRowIds: true,
  idInputName: 'fee_category_id',
  fields: [
    { name: 'labelId', label: 'Fee Category Label', kind: 'select', inputName: 'category_label[]', editInputName: 'category_label', errorSuffix: true },
    { name: 'name', label: 'Fee Category', inputName: 'feeCategory[]', editInputName: 'feeCategory' },
  ],
  columns: [
    { label: 'Fee Category Label', sortKey: 'label', text: (item) => item.label },   // the API sorts by name or createdAt only, so this list sorts in the browser
    { label: 'Fee Category', sortKey: 'name', text: (item) => item.name },
  ],
});
