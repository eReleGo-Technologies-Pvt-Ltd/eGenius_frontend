import { courseMasterService } from '../../../business/configurations/courseMasterService.js';
import { initMasterPage } from '../../components/masterPage.js';

// The Blade's inputs are named board_university[] and so on, and its rows keep the ids of the first row.
const fields = [
  { name: 'boardUniversity', inputName: 'board_university[]', label: 'Board/University' },
  { name: 'institutionType', inputName: 'institution_type[]', label: 'Institution Type' },
  { name: 'course', inputName: 'course[]', label: 'Course' },
  { name: 'stream', inputName: 'stream[]', label: 'Stream' },
  { name: 'combination', inputName: 'combination[]', label: 'Combination' },
];

initMasterPage({
  service: courseMasterService,
  noun: 'Course', columnWidths: [5, 21, 16, 16, 16, 16, 10], inMemory: true,
  fields,
  keepRowIds: true,
  deletable: true,
  columns: [
    { label: 'Board/University', sortKey: 'boardUniversity', text: (item) => item.boardUniversity },     // TODO(UNVERIFIED): sortable field names
    { label: 'Institution Type', sortKey: 'institutionType', text: (item) => item.institutionType },
    { label: 'Course', sortKey: 'course', text: (item) => item.course },
    { label: 'Stream', sortKey: 'stream', text: (item) => item.stream },
    { label: 'Combination', sortKey: 'combination', text: (item) => item.combination },
  ],
});
