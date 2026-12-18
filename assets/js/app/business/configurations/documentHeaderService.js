import { createMasterService } from '../createMasterService.js';
import { documentHeaderApi } from '../../data/configurations/documentHeaderApi.js';

// Swagger: CreateDocumentHeadersRequest { names: [text] } (at most 50, one call for all rows), UpdateDocumentHeaderRequest { name }; names have at most 255 characters.
const masterService = createMasterService(documentHeaderApi, [{ name: 'name', label: 'Document Header' }], {
  createBatch: (rows) => ({ names: rows.map(({ name }) => name) }),
  batchCounts: (result) => ({ inserted: (result && result.created) || 0, existing: (result && result.duplicates) || 0 }),
});

// The shared master service has no deleted / restore calls; they are added here for the Deleted Records page.
export const documentHeaderService = {
  ...masterService,
  deleted: (params) => documentHeaderApi.deleted(params),
  restore: (id) => documentHeaderApi.restore(id),
  restoreAll: () => documentHeaderApi.restoreAll(),
};
