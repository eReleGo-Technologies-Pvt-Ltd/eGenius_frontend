import { createCrudService } from '../createCrudService.js';
import { createManySequentially } from '../createManySequentially.js';
import { serviceRoleApi } from '../../data/configurations/serviceRoleApi.js';

const MAX_LENGTH = 255;                    // Swagger: ServiceRoleRequest maxLength
const LETTERS_AND_SPACES = /^[A-Za-z ]+$/; // same rule as the old Blade form (letters and spaces only)

function validate({ displayName, label }) {
  if (!displayName || !label) return 'Display name and role label are required.';
  if (displayName.length > MAX_LENGTH || label.length > MAX_LENGTH) return `Each field can have at most ${MAX_LENGTH} characters.`;
  if (!LETTERS_AND_SPACES.test(displayName) || !LETTERS_AND_SPACES.test(label)) return 'Only letters and spaces are allowed.';
  return null;
}

const toPayload = ({ displayName, label }) => ({ displayName, label });
const normalize = (values) => ({ displayName: String(values.displayName || '').trim(), label: String(values.label || '').trim() });
const crud = createCrudService(serviceRoleApi, { validate, toPayload });
const create = (values) => crud.create(normalize(values));

export const serviceRoleService = {
  list: (params) => crud.list(params),
  get: (id) => crud.get(id),
  create,
  update: (id, values) => crud.update(id, normalize(values)),
  remove: (id) => crud.remove(id),
  createMany: (valuesList) => createManySequentially(create, valuesList),
};
