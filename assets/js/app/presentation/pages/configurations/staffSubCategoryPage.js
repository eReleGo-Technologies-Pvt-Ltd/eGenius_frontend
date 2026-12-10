import { staffSubCategoryService } from '../../../business/configurations/staffSubCategoryService.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({
  service: staffSubCategoryService,
  noun: 'Staff Subcategory',
  deletable: true,
  fields: [{ name: 'staffCategoryId', label: 'Staff Category', kind: 'select', errorSuffix: true }, { name: 'name', label: 'Staff Subcategory' }],
  columns: [
    { label: 'Staff Category', sortKey: 'staffCategoryName', text: (item) => item.staffCategoryName },
    { label: 'Staff Subcategory', sortKey: 'name', text: (item) => item.name },
  ],
});
