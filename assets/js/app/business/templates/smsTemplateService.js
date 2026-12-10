import { createCrudService } from '../createCrudService.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';
import { smsTemplateApi } from '../../data/templates/smsTemplateApi.js';
import { templateOptionApi } from '../../data/templateOptionApi.js';

const MAX_LENGTH = 255;                      // Swagger: texts
const MAX_DETAIL_LENGTH = 65535;             // Swagger: templateDetail

const fieldLabels = { instituteId: 'Institute', senderId: 'Sender ID', moduleLabel: 'Module', templateId: 'Template ID', templateName: 'Template Name', templateDetail: 'Template Description' };

// values: { instituteId? (add only), senderId, moduleLabel, templateId, templateName, templateDetail }
function validate(values) {
  for (const [name, label] of Object.entries(fieldLabels)) {
    if (name === 'instituteId' && values.instituteId === undefined) continue;     // the edit form cannot change the institute
    if (!values[name]) return `${label} is required.`;
    const maxLength = name === 'templateDetail' ? MAX_DETAIL_LENGTH : MAX_LENGTH;
    if (values[name].length > maxLength) return `${label} can have at most ${maxLength} characters.`;
  }
  return null;
}

const trimmed = (values) => Object.fromEntries(Object.entries(values).map(([name, value]) => [name, String(value || '').trim()]));

// Swagger: CreateSmsTemplateRequest { instituteId, moduleLabel, templateName, templateId, senderId, templateDetail }; UpdateSmsTemplateRequest has no instituteId.
const crud = createCrudService(smsTemplateApi, { validate, toPayload: (values) => values });

export const smsTemplateService = {
  list: (params) => crud.list(params),
  get: (id) => crud.get(id),
  create: (values) => crud.create(trimmed(values)),
  update: (id, values) => crud.update(id, trimmed(values)),
  remove: (id) => crud.remove(id),
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(({ id, name }) => ({ value: id, label: name })),
  loadSenderIds: async () => (await smsTemplateApi.senderIds()).map(({ senderId }) => ({ value: senderId, label: senderId })),
  loadModules: async () => (await templateOptionApi.modules()).map(({ label, name }) => ({ value: label, label: name })),
};
