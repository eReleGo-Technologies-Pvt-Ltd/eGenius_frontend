import { createMasterService } from '../createMasterService.js';
import { academicYearMappingApi } from '../../data/configurations/academicYearMappingApi.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';

const DEFAULT_YES = 'YES';        // the add form sends YES / NO and the edit form Yes / No; Swagger wants a boolean

const toOption = ({ id, name }) => ({ value: id, label: name });
const isDefaultYear = (value) => String(value).toUpperCase() === DEFAULT_YES;

const institutionField = { name: 'institutionId', label: 'Institute', kind: 'select' };
const academicYearField = { name: 'academicYearId', label: 'Academic Year', kind: 'select' };
const defaultYearField = { name: 'defaultYear', label: 'Default Year', kind: 'choice' };

// Swagger: AcademicYearMappingCreateRequest { institutionId, academicYearId, defaultYear }, AcademicYearMappingUpdateRequest { academicYearId, defaultYear }
// (the institute cannot be changed: the edit form shows it read-only)
export const academicYearMappingService = createMasterService(academicYearMappingApi, [institutionField, academicYearField, defaultYearField], {
  updateFields: [academicYearField, defaultYearField],
  toCreatePayload: ({ institutionId, academicYearId, defaultYear }) => ({ institutionId, academicYearId, defaultYear: isDefaultYear(defaultYear) }),
  toUpdatePayload: ({ academicYearId, defaultYear }) => ({ academicYearId, defaultYear: isDefaultYear(defaultYear) }),
  optionLoaders: {
    institutionId: async () => (await institutionOptionApi.institutes()).map(toOption),
    academicYearId: async () => (await academicYearMappingApi.academicYears()).map(toOption),
  },
});
