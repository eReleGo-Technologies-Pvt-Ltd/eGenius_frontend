import { ApiError } from '../core/errors.js';

// const religionService = createCrudService(religionApi, { validate: (values) => (!values.name ? 'Name is required' : null), toPayload: (values) => ({ name: values.name }) })
export function createCrudService(resourceApi, { validate = () => null, toPayload = (values) => values } = {}) {
  const validateValues = (values) => {
    const message = validate(values);
    if (message) throw new ApiError({ message, code: 'VALIDATION' });
  };
  return {
    list: (params) => resourceApi.list(params),
    get: (id) => resourceApi.get(id),
    create(values) { validateValues(values); return resourceApi.create(toPayload(values)); },
    update(id, values) { validateValues(values); return resourceApi.update(id, toPayload(values)); },
    remove: (id) => resourceApi.remove(id),
    deleted: (params) => resourceApi.deleted(params),
    restore: (id) => resourceApi.restore(id),
    restoreAll: () => resourceApi.restoreAll(),
  };
}
