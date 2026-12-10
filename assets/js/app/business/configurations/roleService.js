import { createMasterService } from '../createMasterService.js';
import { roleApi } from '../../data/configurations/roleApi.js';

const VISIBLE_YES = 'YES';        // the Blade's "Visibility to institution ?" values are YES / NO; Swagger wants a boolean

const labelOption = (label) => ({ value: label, label });

// Swagger: RoleCreateRequest { label, displayName, visible }, RoleUpdateRequest { label, displayName } (visibility cannot be edited)
export const roleService = createMasterService(roleApi, [
  { name: 'label', label: 'Role Label', kind: 'select' },
  { name: 'displayName', label: 'Display Name' },
  { name: 'visible', label: 'Visibility', kind: 'choice' },
], {
  updateFields: [{ name: 'label', label: 'Role Label', kind: 'select' }, { name: 'displayName', label: 'Display Name' }],
  toCreatePayload: ({ label, displayName, visible }) => ({ label, displayName, visible: visible === VISIBLE_YES }),
  toUpdatePayload: ({ label, displayName }) => ({ label, displayName }),
  optionLoaders: { label: async () => (await roleApi.labels()).map(labelOption) },
});
