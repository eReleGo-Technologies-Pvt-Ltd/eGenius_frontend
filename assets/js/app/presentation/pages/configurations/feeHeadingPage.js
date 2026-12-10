import { feeHeadingService } from '../../../business/configurations/feeHeadingService.js';
import { initMasterPage } from '../../components/masterPage.js';

// One add form (category + comma separated headings, no "+ / x" rows). The edit panel shows the category read-only (readonly input fee_category) and edits the heading.
const headingField = { name: 'name', label: 'Fee Heading', inputName: 'feeHeading' };

initMasterPage({
  service: feeHeadingService,
  noun: 'Fee Heading',
  deletable: true,
  idInputName: 'fee_heading_id',
  fields: [{ name: 'feeCategoryId', label: 'Fee Category', kind: 'select', inputName: 'fee_category' }, { ...headingField, name: 'names' }],
  editFields: [headingField],
  editValues: (item) => ({ fee_category: item.feeCategory }),
  columns: [
    { label: 'Fee Category', text: (item) => item.feeCategory },           // the API sorts by name or createdAt only
    { label: 'Fee Heading', sortKey: 'name', text: (item) => item.name },
  ],
});
