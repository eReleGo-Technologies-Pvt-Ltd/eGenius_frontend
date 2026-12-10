import { createCrudService } from '../createCrudService.js';
import { emailTemplateApi } from '../../data/templates/emailTemplateApi.js';
import { templateOptionApi } from '../../data/templateOptionApi.js';

const MAX_LENGTH = 255;                      // Swagger: texts
const MAX_DETAIL_LENGTH = 65535;             // Swagger: templateDetail
const MAX_CC = 50;                           // Swagger: emailCc
const DEFAULT_TRIGGER = 'ON_ACTION';         // Swagger: actionTrigger is required (ON_ACTION | ON_SCHEDULE); the Blade has no such field
// TODO(UNVERIFIED): confirm with the Java team which actionTrigger a template created from this form should get (ON_ACTION is sent).

const requiredTexts = [['moduleLabel', 'Module'], ['templateName', 'Template Name'], ['emailTo', 'To'], ['emailSubject', 'Subject'], ['templateDetail', 'Template Content']];

// values: { moduleLabel, templateName, emailTo, emailCc: [roleId], emailSubject, templateDetail, actionTrigger? }
function validate(values) {
  for (const [name, label] of requiredTexts) {
    if (!values[name]) return `${label} is required.`;
    const maxLength = name === 'templateDetail' ? MAX_DETAIL_LENGTH : MAX_LENGTH;
    if (values[name].length > maxLength) return `${label} can have at most ${maxLength} characters.`;
  }
  if (!values.emailCc.length) return 'CC is required.';
  if (values.emailCc.length > MAX_CC) return `CC can have at most ${MAX_CC} roles.`;
  return null;
}

const trimmed = (values) => ({
  moduleLabel: String(values.moduleLabel || '').trim(),
  templateName: String(values.templateName || '').trim(),
  emailTo: String(values.emailTo || '').trim(),
  emailCc: values.emailCc || [],
  emailSubject: String(values.emailSubject || '').trim(),
  templateDetail: String(values.templateDetail || '').trim(),
  actionTrigger: values.actionTrigger || DEFAULT_TRIGGER,
});

// Swagger: EmailTemplateRequest (the same body for create and update)
const crud = createCrudService(emailTemplateApi, { validate, toPayload: (values) => values });

export const emailTemplateService = {
  list: (params) => crud.list(params),
  get: (id) => crud.get(id),
  create: (values) => crud.create(trimmed(values)),
  update: (id, values) => crud.update(id, trimmed(values)),
  remove: (id) => crud.remove(id),
  loadModules: async () => (await templateOptionApi.modules()).map(({ label, name }) => ({ value: label, label: name })),
  // TODO(UNVERIFIED): the Blade shows the role's display_name; the option's `name` is used here
  loadRoles: async () => (await templateOptionApi.roles()).map(({ id, name, label }) => ({ value: id, label: name || label })),
};
