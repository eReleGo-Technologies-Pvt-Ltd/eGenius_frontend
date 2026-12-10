import { dynamicTemplateService } from '../../../business/templates/dynamicTemplateService.js';
import { initTemplateList } from './templateListPage.js';

// TODO(UNVERIFIED): confirm the sortable field names with the Java team
initTemplateList({
  service: dynamicTemplateService,
  mountId: 'dynamicTemplateTable',
  noun: 'template',
  viewPage: 'pages/templates/edit-dynamic-template.html',
  columns: [
    { label: 'Template Category', sortKey: 'categoryName', wrap: true, text: (item) => item.categoryName },
    { label: 'Template Subcategory', sortKey: 'subcategoryName', wrap: true, text: (item) => item.subcategoryName },
    { label: 'Template Name', sortKey: 'templateName', wrap: true, text: (item) => item.templateName },
  ],
});
