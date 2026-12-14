import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

const IMPORT_FILE_FIELD = 'file';    // Swagger: the only part of the multipart body
const WITH_MESSAGE = { includeMessage: true };

// Swagger: /v1/fee-import/etpl
// - GET academic-years?institutionId= -> [AcademicYearOption { id, name, defaultYear: boolean }]
// - GET sample?institutionId=&academicYearId= -> the sample Excel file (Blob)
// - POST (multipart, part 'file') -> FeeImportResult { imported, skipped: [{ row, reason }] }
export const feeImportApi = {
  academicYears: (institutionId) => api.get(ENDPOINTS.FEE_IMPORT.ACADEMIC_YEARS, { params: { institutionId } }),
  sample: (institutionId, academicYearId) => api.get(ENDPOINTS.FEE_IMPORT.SAMPLE, { params: { institutionId, academicYearId }, responseType: 'blob' }),
  upload(file) {
    const formData = new FormData();
    formData.append(IMPORT_FILE_FIELD, file);
    return api.post(ENDPOINTS.FEE_IMPORT.BASE, formData, WITH_MESSAGE);
  },
};
