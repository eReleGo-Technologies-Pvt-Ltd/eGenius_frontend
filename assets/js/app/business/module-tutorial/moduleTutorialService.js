import { createMasterService } from '../createMasterService.js';
import { moduleTutorialApi } from '../../data/module-tutorial/moduleTutorialApi.js';

const NO_LENGTH_LIMIT = Infinity;     // Swagger: ModuleTutorialRequest.url has no maxLength (title: 255, the default)

const fields = [
  { name: 'moduleId', label: 'Module', kind: 'select' },
  { name: 'title', label: 'Module Title' },
  { name: 'tutorialType', label: 'Tutorial Type', kind: 'choice' },
  { name: 'accessFor', label: 'Access For', kind: 'choice' },
  { name: 'url', label: 'URL', maxLength: NO_LENGTH_LIMIT },
];
const toPayload = ({ moduleId, title, url, tutorialType, accessFor }) => ({ moduleId, title, url, tutorialType, accessFor });
const skippedMessage = (count) => `${count} already existing module tutorial${count === 1 ? ' was' : 's were'} skipped.`;

// Swagger: ModuleTutorialRequest { moduleId, title, url, tutorialType DOCUMENT | VIDEO, accessFor WEB | APP }; POST takes { tutorials: [...] } and answers
// { created: [ids], alreadyExisting }, so all rows are saved in one call. TODO(UNVERIFIED): the dropdown shows `name` (the Blade shows display_name).
const masterService = createMasterService(moduleTutorialApi, fields, {
  toCreatePayload: toPayload,
  toUpdatePayload: toPayload,
  createBatch: (tutorials) => ({ tutorials }),
  batchCounts: (result) => ({ inserted: ((result && result.created) || []).length, existing: (result && result.alreadyExisting) || 0 }),
  existingMessage: skippedMessage,
  optionLoaders: { moduleId: async () => (await moduleTutorialApi.modules()).map(({ id, name }) => ({ value: id, label: name })) },
});

// toggleStatus resolves { data: 'ACTIVE' | 'INACTIVE', message }.
export const moduleTutorialService = { ...masterService, toggleStatus: (id) => moduleTutorialApi.toggleStatus(id) };
