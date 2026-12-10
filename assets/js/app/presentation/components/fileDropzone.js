// The attachment box of the notification page: the Dropzone library from the same CDN file as the Blade layout (this file is the only place that talks to it).
// Without the library there is no box and no files are sent.
//   const attachments = createAttachmentDropzone('attachment-dropzone');   attachments.getFiles()   attachments.clear()
const MAX_FILE_SIZE_MB = 2;                                    // same options as the Blade
const ACCEPTED_FILES = '.png,.jpg,.jpeg,.docx,.pdf';
const PARALLEL_UPLOADS = 10;

export function createAttachmentDropzone(elementId) {
  const Dropzone = window.Dropzone || null;
  if (!Dropzone) return { getFiles: () => [], clear: () => {} };
  Dropzone.autoDiscover = false;
  const dropzone = new Dropzone(`#${elementId}`, {
    url: '#',                                                  // nothing is uploaded by Dropzone: the files go with the form
    autoProcessQueue: false,
    addRemoveLinks: true,
    maxFilesize: MAX_FILE_SIZE_MB,
    acceptedFiles: ACCEPTED_FILES,
    uploadMultiple: true,
    parallelUploads: PARALLEL_UPLOADS,
  });
  return { getFiles: () => dropzone.files.filter((file) => file.accepted), clear: () => dropzone.removeAllFiles(true) };
}
