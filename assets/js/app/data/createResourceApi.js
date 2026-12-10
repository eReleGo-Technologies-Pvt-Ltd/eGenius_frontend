import { api } from '../core/httpClient.js';

// Write calls (create, update, remove, restore) resolve { data, message }: `message` is the server's own success text.
const WITH_MESSAGE = { includeMessage: true };

// Java master-data endpoints share one shape. Usage: export const religionApi = createResourceApi(ENDPOINTS.RELIGION.BASE);  (paths: core/endpoints.js)
export function createResourceApi(basePath, extra = {}) {
  return {
    list: (params) => api.get(basePath, { params }),
    get: (id) => api.get(`${basePath}/${id}`),
    create: (body) => api.post(basePath, body, WITH_MESSAGE),
    update: (id, body) => api.put(`${basePath}/${id}`, body, WITH_MESSAGE),
    remove: (id) => api.delete(`${basePath}/${id}`, WITH_MESSAGE),
    deleted: (params) => api.get(`${basePath}/deleted`, { params }),            // only where Java provides it
    restore: (id) => api.post(`${basePath}/${id}/restore`, undefined, WITH_MESSAGE),   // only where Java provides it
    restoreAll: () => api.post(`${basePath}/restore-all`, undefined, WITH_MESSAGE),    // only where Java provides it
    ...extra,
  };
}
