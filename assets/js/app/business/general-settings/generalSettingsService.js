import { generalSettingsApi } from '../../data/general-settings/generalSettingsApi.js';

const INSERTED_FALLBACK = 'Data inserted successfully!';   // Laravel GeneralSettingsService::add, when there was no row yet
const UPDATED_FALLBACK = 'Data updated successfully!';     // the same, when a row existed

// The four sections: the Blade's switch id / name and the Swagger field it is stored in.
export const SECTIONS = Object.freeze([
  { switchId: 'payment_reminder_section', field: 'paymentReminderSection' },
  { switchId: 'help_desk_section', field: 'helpDeskSection' },
  { switchId: 'other_product_section', field: 'otherProductSection' },
  { switchId: 'missed_out_modules_section', field: 'missedOutModulesSection' },
]);

let hasSavedRow = false;     // Swagger: `id` is null before the first save (Laravel: no row in the table)

export const generalSettingsService = {
  // Resolves { [switchId]: boolean }. Without a saved row every section shows as Disabled, as the Blade does when $settings is empty.
  async load() {
    const settings = await generalSettingsApi.get();
    hasSavedRow = Boolean(settings && settings.id);
    return Object.fromEntries(SECTIONS.map(({ switchId, field }) => [switchId, hasSavedRow && settings[field] === true]));
  },

  // values: { [switchId]: boolean } (checked = SHOW). Sends all four booleans; resolves the message to show.
  async save(values) {
    const body = Object.fromEntries(SECTIONS.map(({ switchId, field }) => [field, Boolean(values[switchId])]));
    const { message } = await generalSettingsApi.save(body);
    return message || (hasSavedRow ? UPDATED_FALLBACK : INSERTED_FALLBACK);
  },
};
