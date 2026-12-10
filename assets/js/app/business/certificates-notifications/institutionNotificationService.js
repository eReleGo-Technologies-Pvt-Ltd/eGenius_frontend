import { createCrudService } from '../createCrudService.js';
import { institutionNotificationApi } from '../../data/certificates-notifications/institutionNotificationApi.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';
import { moduleApi } from '../../data/developer/moduleApi.js';
import { templateOptionApi } from '../../data/templateOptionApi.js';

const MAX_TITLE_LENGTH = 255;                // Swagger: title

// Fixed values: the Blade's YES / NO dropdowns. Swagger: these four fields are plain booleans, so there is no list to load.
// The Blade's values are "YES" / "NO" for the read recipient and "1" / "0" for the three other access fields.
export const READ_RECIPIENT_YES = 'YES';
export const READ_RECIPIENT_NO = 'NO';
export const ACCESS_YES = '1';
export const ACCESS_NO = '0';
export const READ_RECIPIENT_CHOICES = [{ value: READ_RECIPIENT_NO, label: 'NO' }, { value: READ_RECIPIENT_YES, label: 'YES' }];
export const ACCESS_CHOICES = [{ value: ACCESS_NO, label: 'NO' }, { value: ACCESS_YES, label: 'YES' }];

const asText = (value) => String(value || '').trim();

// values: the form as typed: { title, description, institutionIds, moduleIds, roleIds, readRecipient: 'YES'|'NO', accessForLike: '1'|'0', accessForUnlike, accessForComments, commentRoleIds, attachments }
function validate(values) {
  if (!asText(values.title)) return 'Title is required.';
  if (asText(values.title).length > MAX_TITLE_LENGTH) return `Title can have at most ${MAX_TITLE_LENGTH} characters.`;
  if (!values.institutionIds.length) return 'Institutions is required.';
  if (!values.roleIds.length) return 'Users is required.';
  if (!values.readRecipient) return 'Access for Read Recipient is required.';
  if (!asText(values.description)) return 'Description is required.';
  if (values.readRecipient === READ_RECIPIENT_YES) {
    if (!values.accessForLike) return 'Access for Like is required.';
    if (!values.accessForUnlike) return 'Access for Unlike is required.';
    if (!values.accessForComments) return 'Access for Comments is required.';
    if (values.accessForComments === ACCESS_YES && !values.commentRoleIds.length) return 'User Type for Comments is required.';
  }
  return null;
}

// Like the Blade's service: when the read recipient is NO, like / unlike / comments are switched off.
function toPayload(values) {
  const hasAccess = values.readRecipient === READ_RECIPIENT_YES;
  const isOn = (choice) => hasAccess && choice === ACCESS_YES;
  const canComment = isOn(values.accessForComments);
  return {
    title: asText(values.title),
    description: asText(values.description),
    institutionIds: values.institutionIds,
    moduleIds: values.moduleIds,
    roleIds: values.roleIds,
    readRecipient: hasAccess,
    accessForLike: isOn(values.accessForLike),
    accessForUnlike: isOn(values.accessForUnlike),
    accessForComments: canComment,
    commentRoleIds: canComment ? values.commentRoleIds : [],
    attachments: values.attachments,
  };
}

const crud = createCrudService(institutionNotificationApi, { validate, toPayload });

const namesOf = (items) => (items || []).map(({ name }) => name).join(', ');           // the Blade shows the names separated by ", "
const yesNo = (isOn) => (isOn ? 'YES' : 'NO');

// What the view page shows (texts only)
export function toNotificationView(notification) {
  return {
    title: notification.title || '',
    description: notification.description || '',
    institutionNames: namesOf(notification.institutions),
    moduleNames: namesOf(notification.modules),
    roleNames: namesOf(notification.roles),
    commentRoleNames: namesOf(notification.commentRoles),
    accessForReadRecipient: yesNo(notification.readRecipient),
    accessForLike: yesNo(notification.accessForLike),
    accessForUnlike: yesNo(notification.accessForUnlike),
    accessForComments: yesNo(notification.accessForComments),
    hasReadRecipient: Boolean(notification.readRecipient),
    attachments: notification.attachments || [],
    counts: notification.counts || {},
  };
}

export const institutionNotificationService = {
  list: (params) => crud.list(params),
  listDeleted: (params) => institutionNotificationApi.listDeleted(params),
  get: async (id) => toNotificationView(await crud.get(id)),
  create: (values) => crud.create(values),
  remove: (id) => crud.remove(id),
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(({ id, name }) => ({ value: id, label: name })),
  // TODO(UNVERIFIED): the Blade shows the role's display_name; the option's `name` is used here
  loadRoles: async () => (await templateOptionApi.roles()).map(({ id, name, label }) => ({ value: id, label: name || label })),
  loadInstitutionModules: async (institutionIds) => (institutionIds.length
    ? (await moduleApi.institutionModules(institutionIds)).map(({ id, displayName, moduleLabel }) => ({ value: id, label: displayName || moduleLabel }))
    : []),
};
