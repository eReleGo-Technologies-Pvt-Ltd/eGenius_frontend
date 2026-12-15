import { api } from '../../core/httpClient.js';
import { ENDPOINTS } from '../../core/endpoints.js';

const WITH_MESSAGE = { includeMessage: true };

// Swagger: /v1/general-settings/etpl
// - GET -> GeneralSettingsDetail { id (null before the first save), helpDeskSection, paymentReminderSection, otherProductSection, missedOutModulesSection } (true = SHOW)
// - PUT GeneralSettingsRequest { the same four booleans } -> adds the row the first time and updates it after; answers no data, only the server message
export const generalSettingsApi = {
  get: () => api.get(ENDPOINTS.GENERAL_SETTINGS.BASE),
  save: (body) => api.put(ENDPOINTS.GENERAL_SETTINGS.BASE, body, WITH_MESSAGE),
};
