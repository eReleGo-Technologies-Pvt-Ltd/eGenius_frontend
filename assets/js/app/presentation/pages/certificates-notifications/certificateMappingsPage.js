import { certificateMappingService } from '../../../business/certificates-notifications/certificateMappingService.js';
import { initTemplateList } from '../templates/templateListPage.js';

// TODO(UNVERIFIED): confirm the sortable field names with the Java team
initTemplateList({
  service: certificateMappingService,
  mountId: 'certificateMappingTable',
  noun: 'certificate mapping',
  viewPage: 'pages/certificates-notifications/edit-institution-certificate-mapping.html',
  columns: [
    { label: 'Institution', sortKey: 'institutionName', wrap: true, text: (item) => item.institutionName },
    { label: 'Template', sortKey: 'templateName', text: (item) => item.templateName },
  ],
});
