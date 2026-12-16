import { subjectService } from '../../../business/configurations/subjectService.js';
import { initMasterPage } from '../../components/masterPage.js';

const fields = [{ name: 'typeId', label: 'Subject Type', kind: 'select', errorSuffix: true }, { name: 'name', label: 'Subject Name' }];

initMasterPage({
  service: subjectService,
  noun: 'Subject', columnWidths: [5, 42, 43, 10],
  deletable: true,
  fields,
  columns: [
    { label: 'Subject Type', text: (item) => item.type },
    { label: 'Subject Name', sortKey: 'name', text: (item) => item.name },
  ],
});
