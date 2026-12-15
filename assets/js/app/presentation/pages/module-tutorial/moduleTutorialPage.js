import { moduleTutorialService } from '../../../business/module-tutorial/moduleTutorialService.js';
import { initMasterPage } from '../../components/masterPage.js';

// The Blade's add rows use module[] / module_title[] / ...; its edit panel uses the plain names (module / module_title / ...).
const fields = [
  { name: 'moduleId', inputName: 'module[]', editInputName: 'module', label: 'Module', kind: 'select', errorSuffix: true },
  { name: 'title', inputName: 'module_title[]', editInputName: 'module_title', label: 'Module Title' },
  { name: 'tutorialType', inputName: 'tutorial_type[]', editInputName: 'tutorial_type', label: 'Tutorial Type', kind: 'choice', errorSuffix: true },
  { name: 'accessFor', inputName: 'access_for[]', editInputName: 'access_for', label: 'Access For', kind: 'choice', errorSuffix: true },
  { name: 'url', inputName: 'module_url[]', editInputName: 'module_url', label: 'URL' },
];

// Swagger: only `title` is sortable (and `createdAt`, which has no column); the search matches the title only.
// TODO(UNVERIFIED): the row `actions` values (this page uses edit / delete, and toggle-status or create for the switch, like the other pages).
initMasterPage({
  service: moduleTutorialService,
  noun: 'Module Tutorial',
  fields,
  deletable: true,
  deleteClass: 'delete',
  idInputName: 'module_tutorial_id',
  columns: [
    { label: 'Module', text: (item) => item.moduleName },
    { label: 'Module Title', sortKey: 'title', text: (item) => item.title },
    { label: 'URL', text: (item) => item.url },
    { label: 'Type', text: (item) => item.tutorialType },
    { label: 'Access For', text: (item) => item.accessFor },
  ],
  statusSwitch: {
    title: 'Change Status',
    confirmText: 'Are you sure you want to change this?',
    confirmButton: 'Yes, change it!',
    successText: 'Data Updated successfully!',
    actions: ['toggle-status', 'create'],
  },
});
