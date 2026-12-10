import { createMasterService } from '../createMasterService.js';
import { academicYearApi } from '../../data/configurations/academicYearApi.js';

// Swagger: AcademicYearRequest { name, fromDate, toDate } (dates are yyyy-MM-dd), all required
export const academicYearService = createMasterService(academicYearApi, [
  { name: 'name', label: 'Academic Year' },
  { name: 'fromDate', label: 'From Date', kind: 'date' },
  { name: 'toDate', label: 'To Date', kind: 'date' },
]);
