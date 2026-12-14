import { feeImportService } from '../../../business/fee-import/feeImportService.js';
import { clearInvalidOnInput, setBusy, validateRequired } from '../../../core/formUtils.js';
import { createElement } from '../../components/dom.js';
import { saveBlob } from '../../components/fileDownload.js';
import { enhanceFileInputs, enhanceSelectPickers, setSelectPickerValue } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { fillSelectOptions } from '../../components/selectOptions.js';

const PAGE_PATH = window.location.pathname;            // the Blade navigates to /etpl/fee-import?institute=&academicYear=; here it is this page
const searchForm = document.getElementById('searchData');
const instituteSelect = document.getElementById('institute');
const academicYearSelect = document.getElementById('academicYear');
const importSection = document.getElementById('importSection');
const sampleForm = document.getElementById('sampleExportForm');
const sampleLink = document.getElementById('downloadSample');
const importForm = document.getElementById('feesImportForm');
const fileInput = document.getElementById('fee_import_file');
const submitButton = document.getElementById('submit');
const skippedBox = document.getElementById('feeImportSkipped');
const skippedList = document.getElementById('feeImportSkippedList');

// ----- Page state lives in the URL (?institute=&academicYear=) -----
const query = new URLSearchParams(window.location.search);
const urlInstitute = query.get('institute') || '';
const urlAcademicYear = query.get('academicYear') || '';
const hasImportSection = query.has('institute') && query.has('academicYear');   // the Blade's @if(isset(...) && isset(...))

let selectedInstitute = urlInstitute;
let selectedAcademicYear = urlAcademicYear;

function reloadPage() {
  window.location.href = `${PAGE_PATH}?institute=${encodeURIComponent(selectedInstitute)}&academicYear=${encodeURIComponent(selectedAcademicYear)}`;
}

// ----- Dropdowns -----
async function updateAcademicYearOptions(institute) {
  if (!institute) return;                                          // Laravel returns an empty list for no institute
  const options = await feeImportService.loadAcademicYears(institute);
  if (institute !== selectedInstitute) return;                     // the user already picked another institute
  fillSelectOptions(academicYearSelect, options);
  enhanceSelectPickers(searchForm);
}

async function loadInstitutes() {
  fillSelectOptions(instituteSelect, await feeImportService.loadInstitutes());
  enhanceSelectPickers(searchForm);
  setSelectPickerValue(instituteSelect, selectedInstitute);
  await updateAcademicYearOptions(selectedInstitute);
  setSelectPickerValue(academicYearSelect, selectedAcademicYear);
}

instituteSelect.addEventListener('change', async () => {
  const newInstitute = instituteSelect.value;
  if (newInstitute === selectedInstitute) return;
  selectedInstitute = newInstitute;
  academicYearSelect.replaceChildren();
  setSelectPickerValue(academicYearSelect, '');
  try {
    await updateAcademicYearOptions(selectedInstitute);
    enhanceSelectPickers(searchForm);
  } catch (error) {
    reportError(error);
  }
});

[instituteSelect, academicYearSelect].forEach((select) => select.addEventListener('change', () => {
  selectedAcademicYear = academicYearSelect.value;
  const unchanged = selectedInstitute === urlInstitute && selectedAcademicYear === urlAcademicYear;   // a preselect must not reload the page again
  if (selectedInstitute && selectedAcademicYear && !unchanged) reloadPage();
}));

searchForm.addEventListener('submit', (event) => event.preventDefault());

loadInstitutes().catch(reportError);

// ----- Import Fees card (only when both values are in the URL) -----
if (!hasImportSection) {
  importSection.remove();
} else {
  importSection.classList.remove('d-none');
  sampleForm.elements.id_institute.value = urlInstitute;
  sampleForm.elements.id_academic.value = urlAcademicYear;
  enhanceFileInputs(importForm);
  clearInvalidOnInput(importForm);

  sampleLink.addEventListener('click', async (event) => {
    event.preventDefault();                       // a plain link would not send the bearer token
    try {
      const { blob, fileName } = await feeImportService.downloadSample(urlInstitute, urlAcademicYear);
      saveBlob(blob, fileName);
    } catch (error) {
      reportError(error);
    }
  });

  const showSkippedRows = (skipped) => {
    skippedList.replaceChildren(...skipped.map(({ row, reason }) => createElement('li', '', `Row ${row}: ${reason}`)));
    skippedBox.classList.toggle('d-none', !skipped.length);
  };

  importForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validateRequired(importForm)) return;
    setBusy(submitButton, true, 'Submitting...');
    showSkippedRows([]);
    let result;
    try {
      result = await feeImportService.upload(fileInput.files[0]);
    } catch (error) {
      reportError(error);
      return;
    } finally {
      setBusy(submitButton, false);               // release the button before the popup waits for OK
    }
    if (result.skipped.length) {                  // keep the page so the skipped rows stay readable
      showSkippedRows(result.skipped);
      await (result.imported > 0 ? popup.warning : popup.error)(result.message);
      return;
    }
    await popup.success(result.message);
    window.location.reload();
  });
}
