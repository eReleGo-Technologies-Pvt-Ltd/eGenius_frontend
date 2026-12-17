import { academicYearService } from '../../../business/configurations/academicYearService.js';
import { formatDisplayDate } from '../../../core/dateUtils.js';
import { initMasterPage } from '../../components/masterPage.js';

initMasterPage({
  service: academicYearService,
  noun: 'Academic Year', columnWidths: [5, 30, 25, 25, 15], inMemory: true,
  deletable: true,
  fields: [
    { name: 'name', label: 'Academic Year' },
    { name: 'fromDate', label: 'From Date', kind: 'date' },
    { name: 'toDate', label: 'To Date', kind: 'date' },
  ],
  // The Blade lists the dates as d/m/Y
  columns: [
    { label: 'Academic Years', sortKey: 'name', plain: true, text: (item) => item.name },
    { label: 'From Date', sortKey: 'fromDate', sortValue: (item) => item.fromDate, plain: true, text: (item) => formatDisplayDate(item.fromDate) },
    { label: 'To Date', sortKey: 'toDate', sortValue: (item) => item.toDate, plain: true, text: (item) => formatDisplayDate(item.toDate) },
  ],
});
