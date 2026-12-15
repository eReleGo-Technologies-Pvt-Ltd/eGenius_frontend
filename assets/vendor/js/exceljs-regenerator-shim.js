// ExcelJS 4.3.0 (exceljs.min.js) sets the global `regeneratorRuntime` while it loads and, when that name does not exist yet, falls back to
// Function("r", "regeneratorRuntime = r"), which the CSP (script-src 'self', no 'unsafe-eval') blocks. Declaring the name first keeps ExcelJS on its normal path.
// Load this file before exceljs.min.js.
var regeneratorRuntime;
