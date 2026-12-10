import { createMasterService } from '../createMasterService.js';
import { moduleApi } from '../../data/developer/moduleApi.js';

const PAGE_MAX_LENGTH = 36;        // Swagger: ModuleRequest.page maxLength

// Swagger: ModuleRequest. The Blade's fields in the Blade's order; parentId is the only optional one (empty = top-level module).
// "priority" is not on the Blade's form, but the edit call sends back the value it loaded so a save does not clear it.
const fields = [
  { name: 'moduleLabel', label: 'Module Label' },
  { name: 'displayName', label: 'Module Display Name' },
  { name: 'parentId', label: 'Parent Modules', kind: 'select', optional: true },
  { name: 'icon', label: 'Icon' },
  { name: 'filePath', label: 'File Url' },
  { name: 'page', label: 'Page Name', maxLength: PAGE_MAX_LENGTH },
  { name: 'type', label: 'Type', kind: 'choice' },
  { name: 'configurationRequired', label: 'Configuration Required ?', kind: 'choice' },
  { name: 'accessFor', label: 'Access For', kind: 'choice' },
  { name: 'customFieldRequired', label: 'Custom Field Required ?', kind: 'choice' },
  { name: 'smsMapped', label: 'Is SMS Mapped ?', kind: 'choice' },
  { name: 'emailMapped', label: 'Is Email Mapped ?', kind: 'choice' },
];

export const moduleService = createMasterService(moduleApi, fields, {
  updateFields: [...fields, { name: 'priority', label: 'Priority', optional: true }],
  optionLoaders: { parentId: async () => (await moduleApi.options()).map(({ id, displayName }) => ({ value: id, label: displayName })) },
});
