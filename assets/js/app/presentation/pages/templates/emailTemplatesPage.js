import { emailTemplateService } from '../../../business/templates/emailTemplateService.js';
import { initTemplateList } from './templateListPage.js';

// The API sorts email templates only by templateName and createdAt (its 400 message lists them), so Module has no sortKey.
initTemplateList({
  service: emailTemplateService,
  mountId: 'emailTemplateTable',
  noun: 'Email template', columnWidths: [5, 30, 50, 15],
  viewPage: 'pages/templates/edit-email-template.html',
  columns: [
    { label: 'Module', text: (item) => item.moduleName },
    { label: 'Template Name', sortKey: 'templateName', wrap: true, text: (item) => item.templateName },
  ],
});
