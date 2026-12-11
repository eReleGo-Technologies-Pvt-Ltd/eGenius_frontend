import { organizationApi } from '../../data/organization/organizationApi.js';
import { ApiError } from '../../core/errors.js';

const MAX_FILE_BYTES = 5 * 1024 * 1024;               // Swagger: up to 5 MB
const ALLOWED_EXTENSIONS = ['xlsx', 'xls'];           // Swagger: .xlsx / .xls (the Blade's file box allows xlsx)
const SAMPLE_FILE_NAME = 'organization_poc_ba_sample.xlsx';
const UPDATED_FALLBACK = 'Organization POC / BA updated successfully.';

const invalid = (message) => new ApiError({ message, code: 'VALIDATION' });

function validateFile(file) {
  if (!file) throw invalid('Import File is required.');
  const extension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.includes(extension)) throw invalid('Only .xlsx files are allowed.');
  if (file.size > MAX_FILE_BYTES) throw invalid('The file must be 5 MB or smaller.');
}

export const organizationBulkUpdateService = {
  // Resolves { signal: 'success' | 'partial' | 'error', message, errors: [string] } (the Blade's signal values)
  async upload(file) {
    validateFile(file);
    const { data, message } = await organizationApi.bulkUpdate(file);
    const updated = (data && data.updated) || 0;
    const errors = (data && Array.isArray(data.errors)) ? data.errors : [];
    let signal = 'success';
    if (errors.length) signal = updated > 0 ? 'partial' : 'error';
    return { signal, message: message || (updated ? `${updated} institution(s) updated.` : UPDATED_FALLBACK), errors };
  },

  async downloadSample() {
    return { blob: await organizationApi.bulkUpdateSample(), fileName: SAMPLE_FILE_NAME };
  },
};
