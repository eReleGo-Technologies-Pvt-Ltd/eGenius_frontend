// SweetAlert2 popups with the same look as the Laravel pages (centered text + one coloured OK button).
// Swal is the global from assets/vendor/js/sweetalert2.min.js; without it we fall back to the browser alert.

const BUTTON_CLASS = { success: 'btn btn-success', warning: 'btn btn-warning', error: 'btn btn-danger', info: 'btn btn-info' };

// SweetAlert hides the page behind it from screen readers; an element that still has focus there (for example the edit panel's close button)
// would trigger a browser warning, so focus is released first.
const releaseFocus = () => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); };

export function showPopup(type, text) {
  if (!window.Swal) { window.alert(text); return Promise.resolve(); }
  releaseFocus();
  return window.Swal.fire({
    text,
    icon: type,
    buttonsStyling: false,
    confirmButtonText: 'OK',
    customClass: { confirmButton: BUTTON_CLASS[type] || BUTTON_CLASS.info },
  });
}

// Confirm dialog like the Blade's: resolves true when confirmed; Cancel shows the "Cancelled" popup and resolves false.
async function confirmAction(text, confirmButtonText) {
  if (!window.Swal) return window.confirm(text);
  releaseFocus();
  const answer = await window.Swal.fire({
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: 'No,Cancel',
    customClass: { confirmButton: 'btn btn-success', cancelButton: 'btn btn-danger' },
    buttonsStyling: false,
  });
  if (answer.isConfirmed) return true;
  if (answer.dismiss === window.Swal.DismissReason.cancel) {
    await window.Swal.fire({ icon: 'error', text: 'Cancelled', buttonsStyling: false, customClass: { confirmButton: 'btn btn-info' } });
  }
  return false;
}

const confirmDelete = (confirmButtonText = 'Yes, delete it!') => confirmAction('Are you sure you want to delete this?', confirmButtonText);   // a page may pass its Blade's own button text
const confirmStatusChange = () => confirmAction('Are you sure you want to change the status?', 'Yes, change it!');

export const popup = {
  success: (text) => showPopup('success', text),
  warning: (text) => showPopup('warning', text),
  error: (text) => showPopup('error', text),
  confirm: confirmAction,                       // any text and button text, same Cancel -> "Cancelled" popup
  confirmDelete,
  confirmStatusChange,
};
