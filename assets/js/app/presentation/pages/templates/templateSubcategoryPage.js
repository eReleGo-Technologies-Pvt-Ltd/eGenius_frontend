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
  noun: 'Template Subcategory', columnWidths: [5, 35, 25, 25, 10],
  fields,
  keepRowIds: true,
  deletable: true,
  idInputName: 'template_subcategory_id',
  columns: [
    { label: 'Template Category', text: (item) => item.categoryName },      // The API sorts subcategories only by label, displayName and createdAt (its 400 message lists them)
    { label: 'Label', sortKey: 'label', text: (item) => item.label },
    { label: 'Display Name', sortKey: 'displayName', text: (item) => item.displayName },
  ],
});
