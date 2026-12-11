// Multipart body of the Java endpoints that take a JSON part plus files (organizations, institutes):
// part 'data' = the JSON request (application/json), then one part per file. Files left empty are not sent (the server keeps the saved one).
const DATA_PART = 'data';
const JSON_TYPE = 'application/json';

// files: { partName: File | null | undefined }
export function toJsonPartFormData(payload, files = {}) {
  const formData = new FormData();
  formData.append(DATA_PART, new Blob([JSON.stringify(payload)], { type: JSON_TYPE }));
  Object.entries(files).forEach(([partName, file]) => { if (file) formData.append(partName, file); });
  return formData;
}
