import { createMasterService } from '../createMasterService.js';
import { documentHeaderApi } from '../../data/configurations/documentHeaderApi.js';

// Swagger: CreateDocumentHeadersRequest { names: [text] } (at most 50, one call for all rows), UpdateDocumentHeaderRequest { name }; names have at most 255 characters.
export const documentHeaderService = createMasterService(documentHeaderApi, [{ name: 'name', label: 'Document Header' }], {
  createBatch: (rows) => ({ names: rows.map(({ name }) => name) }),
  batchCounts: (result) => ({ inserted: (result && result.created) || 0, existing: (result && result.duplicates) || 0 }),
});
