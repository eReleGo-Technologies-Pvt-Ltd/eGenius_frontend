import { createCrudService } from '../createCrudService.js';
import { contentPageApi } from '../../data/templates/contentPageApi.js';
import { institutionOptionApi } from '../../data/institutionOptionApi.js';

const MAX_LENGTH = 255;                      // Swagger: pageName
const MAX_DETAIL_LENGTH = 65535;             // Swagger: pageContent
const MAX_ORDER = 1000000;                   // Swagger: pageOrder 0 .. 1000000

// values: { instituteId, pageName, pageOrder (text of the number input), pageContent }
function validate({ instituteId, pageName, pageOrder, pageContent }) {
  if (!instituteId) return 'Institute is required.';
  if (!pageName) return 'Page Name is required.';
  if (pageName.length > MAX_LENGTH) return `Page Name can have at most ${MAX_LENGTH} characters.`;
  if (pageOrder === '') return 'Page Order is required.';
  const order = Number(pageOrder);
  if (!Number.isInteger(order) || order < 0 || order > MAX_ORDER) return `Page Order must be a whole number from 0 to ${MAX_ORDER}.`;   // the Blade: min=0
  if (!pageContent) return 'Page Content is required.';
  if (pageContent.length > MAX_DETAIL_LENGTH) return `Page Content can have at most ${MAX_DETAIL_LENGTH} characters.`;
  return null;
}

const normalize = (values) => ({
  instituteId: String(values.instituteId || '').trim(),
  pageName: String(values.pageName || '').trim(),
  pageOrder: String(values.pageOrder ?? '').trim(),
  pageContent: String(values.pageContent || '').trim(),
});

// Swagger: ContentPageRequest { instituteId, pageName, pageOrder (integer), pageContent } for create and update.
// (The Blade also sends a page_slug made from the name; the Swagger has no such field and returns pageSlug itself.)
const crud = createCrudService(contentPageApi, {
  validate,
  toPayload: ({ instituteId, pageName, pageOrder, pageContent }) => ({ instituteId, pageName, pageOrder: Number(pageOrder), pageContent }),
});

export const contentPageService = {
  list: (params) => crud.list(params),
  get: (id) => crud.get(id),
  create: (values) => crud.create(normalize(values)),
  update: (id, values) => crud.update(id, normalize(values)),
  remove: (id) => crud.remove(id),
  deleted: (params) => crud.deleted(params),
  restore: (id) => crud.restore(id),
  restoreAll: () => crud.restoreAll(),
  toggleStatus: (id) => contentPageApi.toggleStatus(id),
  loadInstitutes: async () => (await institutionOptionApi.institutes()).map(({ id, name }) => ({ value: id, label: name })),
};
