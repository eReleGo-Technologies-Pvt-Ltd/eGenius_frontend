import { institutionNotificationService } from '../../../business/certificates-notifications/institutionNotificationService.js';
import { formatDisplayDateTime } from '../../../core/dateUtils.js';
import { initTemplateList } from '../templates/templateListPage.js';

// The Blade's deleted records: Title and Date and Time only, no actions (Swagger has no restore for notifications).
// TODO(UNVERIFIED): confirm the sortable field names with the Java team
initTemplateList({
  service: { list: institutionNotificationService.listDeleted },
  mountId: 'notificationTable',
  noun: 'notification',
  withActions: false,
  columnWidths: [5, 55, 40],                              // no Blade widths for this three-column list: fixed so the columns stay put when sorting
  columns: [
    { label: 'Title', sortKey: 'title', wrap: true, text: (item) => item.title },
    { label: 'Date and Time', sortKey: 'createdAt', wrap: true, text: (item) => formatDisplayDateTime(item.createdAt) },
  ],
});
