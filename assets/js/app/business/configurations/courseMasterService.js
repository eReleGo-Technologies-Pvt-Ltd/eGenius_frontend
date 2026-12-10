import { createMasterService } from '../createMasterService.js';
import { courseMasterApi } from '../../data/configurations/courseMasterApi.js';

const NO_LIMIT = Infinity;          // Swagger: combination has no maxLength (the other four texts allow 255)

const fields = [
  { name: 'boardUniversity', label: 'Board/University' },
  { name: 'institutionType', label: 'Institution Type' },
  { name: 'course', label: 'Course' },
  { name: 'stream', label: 'Stream' },
  { name: 'combination', label: 'Combination', maxLength: NO_LIMIT },
];

// Swagger: CreateCourseMastersRequest { rows: [CourseMasterInput] } (all rows in one call) -> { inserted, existing }
export const courseMasterService = createMasterService(courseMasterApi, fields, {
  createBatch: (rows) => ({ rows }),
  batchCounts: (result) => ({ inserted: (result && result.inserted) || 0, existing: (result && result.existing) || 0 }),
});
