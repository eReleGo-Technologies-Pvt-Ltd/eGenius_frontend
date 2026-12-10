import { createCrudService } from '../createCrudService.js';
import { certificateMappingApi } from '../../data/certificates-notifications/certificateMappingApi.js';
import { dynamicTemplateApi } from '../../data/templates/dynamicTemplateApi.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';

const MAX_PAGE_SIZE = 100;                   // Swagger: EtplPageRequest.size is at most 100

// Fixed values: the Blade's "Certificate Size" options. Swagger: certificateSize is a plain string without an enum and there is no options endpoint.
export const CERTIFICATE_SIZES = [
  { value: 'A4-P', paper: 'A4', orientation: 'portrait' },
  { value: 'A4-L', paper: 'A4', orientation: 'landscape' },
  { value: 'A5-P', paper: 'A5', orientation: 'portrait' },
  { value: 'A5-L', paper: 'A5', orientation: 'landscape' },
];
export const DEFAULT_CERTIFICATE_SIZE = 'A4-P';             // selected on the add page, like the Blade

const requiredFields = [['institutionId', 'Institute'], ['dynamicTemplateId', 'Template'], ['certificateSize', 'Certificate Size'], ['templateContent', 'Template Description']];

// values: { institutionId, dynamicTemplateId, certificateSize, serialNumberFormat?, templateContent }
function validate(values) {
  const missing = requiredFields.find(([name]) => !values[name]);
  return missing ? `${missing[1]} is required.` : null;
}

const trimmed = (values) => Object.fromEntries(Object.entries(values)
  .filter(([, value]) => value !== undefined)
  .map(([name, value]) => [name, String(value || '').trim()]));

// Swagger: CertificateMappingRequest (the same body for create and update; serialNumberFormat is not on the Blade's form)
const crud = createCrudService(certificateMappingApi, { validate, toPayload: (values) => values });

// Every dynamic template for the Template dropdown (the Blade's getAll()): the endpoint is paged, so all pages are read.
async function loadAllTemplates() {
  const templates = [];
  let page = 0;
  let totalPages = 1;
  while (page < totalPages) {
    const result = await dynamicTemplateApi.list({ page, size: MAX_PAGE_SIZE });
    templates.push(...(result.content || []));
    totalPages = result.totalPages || 0;
    page += 1;
  }
  return templates;
}

export const certificateMappingService = {
  list: (params) => crud.list(params),
  get: (id) => crud.get(id),
  create: (values) => crud.create(trimmed(values)),
  update: (id, values) => crud.update(id, trimmed(values)),
  remove: (id) => crud.remove(id),
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(({ id, name }) => ({ value: id, label: name })),
  loadTemplates: async () => (await loadAllTemplates()).map(({ id, templateName }) => ({ value: id, label: templateName })),
  loadTemplateContent: async (templateId) => (await dynamicTemplateApi.get(templateId)).templateContent || '',
  // { entities: [{ entity, columns }], manualTokens: [text] } for the chosen institute (no institute: the manual tokens only)
  loadTokens: async (institutionId) => {
    const { entities = [], manualTokens = [] } = (await certificateMappingApi.tokens(institutionId)) || {};
    return { entities, manualTokens };
  },
};

// "Certificate Size" options: the add page of the Blade spells "Potrait", its edit page "Portrait".
export const certificateSizeOptions = (portraitSpelling) => CERTIFICATE_SIZES.map(({ value, paper, orientation }) => ({
  value,
  label: `${paper} - ${orientation === 'portrait' ? portraitSpelling : 'Landscape'}`,
}));
