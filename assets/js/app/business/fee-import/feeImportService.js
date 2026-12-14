import { feeImportApi } from '../../data/fee-import/feeImportApi.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';
import { ApiError } from '../../core/errors.js';

const ALLOWED_EXTENSIONS = ['xlsx'];                  // the Blade's file box allows xlsx only
const SAMPLE_FILE_NAME = 'sampleFee.xlsx';            // Laravel: download('sampleFee.xlsx')
const IMPORTED_FALLBACK = 'Excel file imported successfully';   // Laravel's success message
const DEFAULT_YEAR_TEXT = { true: 'Yes', false: 'No' };         // Laravel prints tbl_academic_year_mappings.default_year (enum 'No' / 'Yes')

const toInstituteOption = ({ id, name }) => ({ value: id, label: name });
const toAcademicYearOption = ({ id, name, defaultYear }) => ({ value: id, label: `${name} (${DEFAULT_YEAR_TEXT[Boolean(defaultYear)]})` });
const invalid = (message) => new ApiError({ message, code: 'VALIDATION' });

function validateFile(file) {
  if (!file) throw invalid('Please select the file.');          // Laravel's message
  const extension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.includes(extension)) throw invalid('Only .xlsx files are allowed.');
}

export const feeImportService = {
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(toInstituteOption),
  loadAcademicYears: async (institutionId) => (await feeImportApi.academicYears(institutionId)).map(toAcademicYearOption),

  async downloadSample(institutionId, academicYearId) {
    return { blob: await feeImportApi.sample(institutionId, academicYearId), fileName: SAMPLE_FILE_NAME };
  },

  // Resolves { message, imported, skipped: [{ row, reason }] }
  async upload(file) {
    validateFile(file);
    const { data, message } = await feeImportApi.upload(file);
    const skipped = data && Array.isArray(data.skipped) ? data.skipped : [];
    return { message: message || IMPORTED_FALLBACK, imported: (data && data.imported) || 0, skipped };
  },
};
