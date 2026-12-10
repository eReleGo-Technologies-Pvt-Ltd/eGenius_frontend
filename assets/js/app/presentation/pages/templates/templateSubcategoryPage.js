import { templateSubcategoryService } from '../../../business/templates/templateSubcategoryService.js';
import { initMasterPage } from '../../components/masterPage.js';

// The Blade's add rows use label[] / displayName[] / templateCategory[]; its edit panel uses the plain names.
const fields = [
  { name: 'categoryId', inputName: 'templateCategory[]', editInputName: 'templateCategory', label: 'Template Category', kind: 'select', errorSuffix: true, addedRowTitle: 'Template Category' },
  { name: 'label', inputName: 'label[]', editInputName: 'label', label: 'Label' },
  { name: 'displayName', inputName: 'displayName[]', editInputName: 'displayName', label: 'Display Name' },
];

initMasterPage({
  service: templateSubcategoryService,
  noun: 'Template Subcategory',
  fields,
  keepRowIds: true,
  deletable: true,
  idInputName: 'template_subcategory_id',
  columns: [
    { label: 'Template Category', sortKey: 'categoryName', text: (item) => item.categoryName },      // TODO(UNVERIFIED): sortable field names
    { label: 'Label', sortKey: 'label', text: (item) => item.label },
    { label: 'Display Name', sortKey: 'displayName', text: (item) => item.displayName },
  ],
});
