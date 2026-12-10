import { createCrudService } from '../createCrudService.js';
import { subjectActivityApi } from '../../data/configurations/subjectActivityApi.js';

const MAX_LENGTH = 255;                 // Swagger: activity title maxLength
const MAX_ACTIVITIES = 50;              // Swagger: at most 50 activities per call
const SEARCH_RESULT_COUNT = 10;         // size of the page the subject search asks for

// values: { subjectId?, activities: [{ id?, title }] }
function validate({ subjectId, activities }) {
  if (subjectId !== undefined && !subjectId) return 'Search Subject is required.';
  if (!activities.length || activities.some(({ title }) => !title)) return 'Activities is required.';
  if (activities.length > MAX_ACTIVITIES) return `You can save at most ${MAX_ACTIVITIES} activities at a time.`;
  if (activities.some(({ title }) => title.length > MAX_LENGTH)) return `Activities can have at most ${MAX_LENGTH} characters.`;
  return null;
}

// Swagger: CreateSubjectActivitiesRequest { subjectId, activities: [title] }; UpdateSubjectActivitiesRequest { activities: [{ id?, title }] }
// (an entry with an id is renamed, an entry without an id is added)
const normalize = (activities) => activities.map(({ id, title }) => ({ id, title: String(title || '').trim() }));
const toCreatePayload = ({ subjectId, activities }) => ({ subjectId, activities: activities.map(({ title }) => title) });
const toUpdatePayload = ({ activities }) => ({ activities: activities.map(({ id, title }) => (id ? { id, title } : { title })) });

const createCrud = createCrudService(subjectActivityApi, { validate, toPayload: toCreatePayload });
const updateCrud = createCrudService(subjectActivityApi, { validate, toPayload: toUpdatePayload });

export const subjectActivityService = {
  list: (params) => createCrud.list(params),
  get: (subjectId) => createCrud.get(subjectId),
  create: ({ subjectId, activities }) => createCrud.create({ subjectId: String(subjectId || ''), activities: normalize(activities) }),
  update: (subjectId, activities) => updateCrud.update(subjectId, { activities: normalize(activities) }),
  remove: (subjectId) => createCrud.remove(subjectId),
  removeActivity: (activityId) => subjectActivityApi.removeActivity(activityId),

  // Autocomplete of the Blade: [{ label, value, id }] for the text typed so far.
  async searchSubjects(term) {
    const page = await subjectActivityApi.subjects({ page: 0, size: SEARCH_RESULT_COUNT, search: term });
    return ((page && page.content) || []).map(({ id, label }) => ({ id, label, value: label }));
  },
};
