import { createMasterService } from '../createMasterService.js';
import { subjectApi } from '../../data/configurations/subjectApi.js';

const fields = [
  { name: 'typeId', label: 'Subject Type', kind: 'select' },
  { name: 'name', label: 'Subject Name' },
];
const toPayload = ({ typeId, name }) => ({ typeId, name });

// Swagger: SubjectRequest { typeId, name }; POST takes { subjects: [...] }, so all rows are saved in one call.
export const subjectService = createMasterService(subjectApi, fields, {
  toCreatePayload: toPayload,
  toUpdatePayload: toPayload,
  createBatch: (subjects) => ({ subjects }),
  optionLoaders: { typeId: async () => (await subjectApi.types()).map(({ id, displayName }) => ({ value: id, label: displayName })) },
});
