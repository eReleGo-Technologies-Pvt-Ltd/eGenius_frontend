import { emailTemplateService } from '../../../business/templates/emailTemplateService.js';
import { initTemplateList } from './templateListPage.js';

// TODO(UNVERIFIED): confirm the sortable field names with the Java team
initTemplateList({
  service: emailTemplateService,
  mountId: 'emailTemplateTable',
  noun: 'Email template',
  viewPage: 'pages/templates/edit-email-template.html',
  columns: [
    { label: 'Module', sortKey: 'moduleName', text: (item) => item.moduleName },
    { label: 'Template Name', sortKey: 'templateName', wrap: true, text: (item) => item.templateName },
  ],
});
