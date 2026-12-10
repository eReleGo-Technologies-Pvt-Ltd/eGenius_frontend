import { smsTemplateService } from '../../../business/templates/smsTemplateService.js';
import { initTemplateList } from './templateListPage.js';

// TODO(UNVERIFIED): confirm the sortable field names with the Java team
initTemplateList({
  service: smsTemplateService,
  mountId: 'smsTemplateTable',
  noun: 'SMS template',
  viewPage: 'pages/templates/edit-sms-template.html',
  columns: [
    { label: 'Institution', sortKey: 'instituteName', wrap: true, text: (item) => item.instituteName },
    { label: 'Module', sortKey: 'moduleName', text: (item) => item.moduleName },
    { label: 'Template Name', sortKey: 'templateName', wrap: true, text: (item) => item.templateName },
    { label: 'Template ID', sortKey: 'templateId', wrap: true, text: (item) => item.templateId },
    { label: 'Sender ID', sortKey: 'senderId', wrap: true, text: (item) => item.senderId },
  ],
});
