import { createMasterService } from '../createMasterService.js';
import { senderEntityApi } from '../../data/configurations/senderEntityApi.js';

const fields = [
  { name: 'senderId', label: 'Sender ID' },
  { name: 'entityId', label: 'Entity ID' },
];

// Swagger: SenderEntityInput { senderId, entityId } (255 characters each); POST takes { rows: [...] } (at most 100), so all rows are saved in one call.
export const senderEntityService = createMasterService(senderEntityApi, fields, {
  createBatch: (rows) => ({ rows }),
  batchCounts: (result) => ({ inserted: (result && result.created) || 0, existing: (result && result.duplicates) || 0 }),
});
