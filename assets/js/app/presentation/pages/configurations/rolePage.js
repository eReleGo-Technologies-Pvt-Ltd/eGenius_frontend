import { roleService } from '../../../business/configurations/roleService.js';
import { initMasterPage } from '../../components/masterPage.js';

const yesNo = (flag) => (flag ? 'Yes' : 'No');
const roleLabelField = { name: 'label', label: 'Role Label', kind: 'select', errorSuffix: true };
const displayNameField = { name: 'displayName', label: 'Display Name' };

initMasterPage({
  service: roleService,
  noun: 'Role',
  inMemory: true,
  columnWidths: [5, 25, 25, 15, 15, 15],           // the Blade's column widths
  deletable: true,
  fields: [roleLabelField, displayNameField, { name: 'visible', label: 'Visibility', kind: 'choice' }],
  editFields: [roleLabelField, displayNameField],
  columns: [
    { label: 'Role Label', sortKey: 'label', text: (item) => item.label },
    { label: 'Display Name', sortKey: 'displayName', text: (item) => item.displayName },
    { label: 'Default', sortKey: 'defaultRole', text: (item) => yesNo(item.defaultRole) },   // the API sorts by label / displayName only, so this list sorts in the browser
    { label: 'Visibility', sortKey: 'visible', text: (item) => yesNo(item.visible) },
  ],
  canEdit: (item) => !item.defaultRole,                                  // the Blade shows the edit icon only for non-default roles ...
  noActionText: 'No Action',                                             // ... and a "No Action" badge for the default ones
});
