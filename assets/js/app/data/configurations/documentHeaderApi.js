import { createResourceApi } from '../createResourceApi.js';
import { ENDPOINTS } from '../../core/endpoints.js';

// Swagger: /v1/document-headers/etpl (list, get, create { names: [...] } -> { created, duplicates }, update { name }, remove; deleted / restore /
// restore-all exist, but the Blade has none of them: its delete button is commented out and it has no deleted list).
export const documentHeaderApi = createResourceApi(ENDPOINTS.DOCUMENT_HEADER.BASE);
