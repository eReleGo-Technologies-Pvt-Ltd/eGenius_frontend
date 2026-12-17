import { institutionNotificationService } from '../../../business/certificates-notifications/institutionNotificationService.js';
import { formatDisplayDateTime } from '../../../core/dateUtils.js';
import { initTemplateList } from '../templates/templateListPage.js';

// TODO(UNVERIFIED): confirm the sortable field names with the Java team
initTemplateList({
  service: institutionNotificationService,
  mountId: 'notificationTable',
  noun: 'notification', columnWidths: [5, 40, 25, 20, 10], inMemory: true,
  viewPage: 'pages/certificates-notifications/view-institution-notification.html',
  columns: [
    { label: 'Title', sortKey: 'title', wrap: true, text: (item) => item.title },
    { label: 'Date and Time', sortKey: 'createdAt', sortValue: (item) => item.createdAt, wrap: true, text: (item) => formatDisplayDateTime(item.createdAt) },
    { label: 'View Count', sortKey: 'viewCount', sortValue: (item) => item.viewCount ?? 0, wrap: true, text: (item) => String(item.viewCount ?? 0) },
  ],
});
