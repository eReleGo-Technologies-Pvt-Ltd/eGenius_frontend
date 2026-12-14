// Pincode suggestions shared by the pages with a pincode autocomplete (Blade: POST /etpl/pincode-address; Java: GET /v1/pincodes/{pincode}).
// The suggestions are the post offices of the pincode; the chosen item carries the whole address ({ postOffice, city, taluk, district, state, pincode }).
//   enhanceAutocomplete(pincodeInput, { search: createPostOfficeSearch(fetchAddresses), onSelect: ({ address }) => ... })
export const PINCODE_LENGTH = 6;                           // Swagger: GET /v1/pincodes/{pincode} needs the whole 6-digit pincode

// fetchAddresses(pincode) resolves the PincodeAddress list of the pincode.
export const createPostOfficeSearch = (fetchAddresses) => async (term) => {
  if (term.length !== PINCODE_LENGTH) return [];
  const addresses = await fetchAddresses(term);
  return addresses.map((address) => ({ label: address.postOffice, value: address.pincode || term, address }));
};
