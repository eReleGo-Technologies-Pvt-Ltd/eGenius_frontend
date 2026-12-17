import { dynamicTemplateService } from '../../../business/templates/dynamicTemplateService.js';
import { initTemplateList } from './templateListPage.js';

// The API sorts dynamic templates only by templateName and createdAt (its 400 message lists them), so Category and Subcategory have no sortKey.
initTemplateList({
  service: dynamicTemplateService,
  mountId: 'dynamicTemplateTable',
  noun: 'template', columnWidths: [5, 25, 25, 35, 10],
  viewPage: 'pages/templates/edit-dynamic-template.html',
  columns: [
    { label: 'Template Category', wrap: true, text: (item) => item.categoryName },
    { label: 'Template Subcategory', wrap: true, text: (item) => item.subcategoryName },
    { label: 'Template Name', sortKey: 'templateName', wrap: true, text: (item) => item.templateName },
  ],
});
