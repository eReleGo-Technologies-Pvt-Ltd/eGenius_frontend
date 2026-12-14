import { ledgerPageUrl, transactionService } from '../../business/transactions/transactionService.js';
import { enhanceAutocomplete } from './formPlugins.js';

// Search box "Search Organization/Institution" (Transactions page and Organization list): jQuery UI autocomplete over
// GET /organizations/etpl/search; a choice fills the hidden id fields and opens the Transactions page of that organization / institution.
export function enableLedgerSearch(input, organizationField, institutionField) {
  enhanceAutocomplete(input, {
    search: (term) => transactionService.searchOrganizations(term),
    onSelect: (item) => {
      organizationField.value = item.organizationId;
      institutionField.value = item.institutionId;
      window.location.replace(ledgerPageUrl(item.organizationId, item.institutionId));
    },
  });
}
