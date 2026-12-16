import { smsTemplateService } from '../../../business/templates/smsTemplateService.js';
import { initTemplateList } from './templateListPage.js';

// The API sorts SMS templates only by templateName, templateId, senderId and createdAt (its 400 message lists them), so Institution and Module have no sortKey.
initTemplateList({
  service: smsTemplateService,
  mountId: 'smsTemplateTable',
  noun: 'SMS template', columnWidths: [5, 20, 15, 25, 10, 10, 15],
  viewPage: 'pages/templates/edit-sms-template.html',
  columns: [
    { label: 'Institution', wrap: true, text: (item) => item.instituteName },
    { label: 'Module', text: (item) => item.moduleName },
    { label: 'Template Name', sortKey: 'templateName', wrap: true, text: (item) => item.templateName },
    { label: 'Template ID', sortKey: 'templateId', wrap: true, text: (item) => item.templateId },
    { label: 'Sender ID', sortKey: 'senderId', wrap: true, text: (item) => item.senderId },
  ],
});
