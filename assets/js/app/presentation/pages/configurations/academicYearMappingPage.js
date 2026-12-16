import { academicYearMappingService } from '../../../business/configurations/academicYearMappingService.js';
import { createElement } from '../../components/dom.js';
import { initMasterPage } from '../../components/masterPage.js';

const institutionField = { name: 'institutionId', inputName: 'institute', label: 'Institute', kind: 'select' };
const academicYearField = { name: 'academicYearId', inputName: 'academicYear', label: 'Academic Year', kind: 'select' };
const defaultYearField = { name: 'defaultYear', label: 'Default Year', kind: 'choice' };

// The Blade shows the default year as a green "Yes" or a red "No" badge.
const defaultYearBadge = ({ defaultYear }) => (defaultYear
  ? createElement('span', 'badge badge-pill badge-soft-success rounded-pill fs-12', 'Yes')
  : createElement('span', 'badge badge-pill badge-soft-danger rounded-pill fs-12', 'No'));

initMasterPage({
  service: academicYearMappingService,
  noun: 'Academic Year Mapping', columnWidths: [5, 35, 25, 25, 10], inMemory: true,
  deletable: true,
  fields: [institutionField, academicYearField, defaultYearField],
  editFields: [academicYearField, defaultYearField],
  idInputName: 'academic_year_mapping_id',
  // The edit form shows the institute (read-only, not changeable) and the default year as Yes / No
  editValues: (item) => ({ institute_name: item.institutionName, institute: item.institutionId, defaultYear: item.defaultYear ? 'Yes' : 'No' }),
  columns: [
    { label: 'Institute', sortKey: 'institutionName', text: (item) => item.institutionName },      // TODO(UNVERIFIED): sortable field names
    { label: 'Academic Year', sortKey: 'academicYearName', text: (item) => item.academicYearName },
    { label: 'Default Year', sortKey: 'defaultYear', node: defaultYearBadge, text: (item) => (item.defaultYear ? 'Yes' : 'No') },
  ],
});
