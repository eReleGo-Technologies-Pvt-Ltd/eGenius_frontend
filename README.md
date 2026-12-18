# Java-Frontend-Axios

Static HTML / CSS / vanilla JavaScript (ES modules) front-end for the Java backend
(`https://qa-backend.egenius.in/api/v1`, Swagger: `/api/swagger-ui/index.html`, spec: `/api/v3/api-docs`).
The screens copy the look of the Laravel `egenius-multitenant-dashboard` pages.

**This folder uses Axios** (vendored ESM build, `assets/vendor/axios/axios.min.js`) for all HTTP calls. Its sibling `Java-Frontend` is the same project written with the native `fetch`.
Pages, business, data and presentation code are kept in step between the two folders; only `core/axiosClient.js` and `core/httpClient.js` (HTTP), `core/endpoints.js` / `core/env.js` (paths and environments) and the auth / session code differ on purpose.

## Run

```
php -S localhost:3000        (or: npx serve -l 3000)
```

Open **http://localhost:3000/** (redirects to login or the dashboard).
Port **3000** is required: the QA API only allows CORS for `http://localhost:3000`.
ES modules do not run from `file://`, so always use the http address.

| Page | URL |
|---|---|
| Login | `http://localhost:3000/pages/login.html` |
| Forgot password | `http://localhost:3000/pages/forgot-password.html` |
| Reset password (link from the e-mail) | `http://localhost:3000/pages/reset-password.html?token=...` |
| Dashboard | `http://localhost:3000/pages/dashboard.html` (role `developer`: only the text "Developer Dashboard"; every other role: institution cards, PO Received cards, Collection Overview with month picker and pie chart, Monthly Transaction Overview and Monthly Renewal Overview with their offcanvases and Export To Excel buttons) |
| Service Roles | `http://localhost:3000/pages/configurations/service-roles.html` |
| Users (Service Employee) | `http://localhost:3000/pages/configurations/service-employee.html` (edit: `edit-service-employee.html?id=<id>`, deleted: `deleted-service-employee.html`) |
| Religion | `http://localhost:3000/pages/configurations/religion.html` |
| Nationality | `http://localhost:3000/pages/configurations/nationality.html` |
| Blood Group | `http://localhost:3000/pages/configurations/blood-group.html` |
| Caste Category | `http://localhost:3000/pages/configurations/caste-category.html` |
| Admission Type | `http://localhost:3000/pages/configurations/admission-type.html` |
| Division | `http://localhost:3000/pages/configurations/division.html` |
| Department | `http://localhost:3000/pages/configurations/department.html` |
| Designation | `http://localhost:3000/pages/configurations/designation.html` |
| Room Type | `http://localhost:3000/pages/configurations/room-type.html` |
| Room Category | `http://localhost:3000/pages/configurations/room-category.html` |
| Standard | `http://localhost:3000/pages/configurations/standard.html` |
| Standard Year | `http://localhost:3000/pages/configurations/standard-year.html` |
| Fee Category Label | `http://localhost:3000/pages/configurations/fee-category-label.html` |
| Fee Category | `http://localhost:3000/pages/configurations/fee-category.html` |
| Fee Type | `http://localhost:3000/pages/configurations/fee-type.html` |
| Fee Heading | `http://localhost:3000/pages/configurations/fee-heading.html` |
| Academic Year | `http://localhost:3000/pages/configurations/academic-year.html` |
| Roles | `http://localhost:3000/pages/configurations/role.html` |
| Subjects | `http://localhost:3000/pages/configurations/subject.html` |
| Staff Subcategory | `http://localhost:3000/pages/configurations/staff-sub-category.html` |
| Modules | `http://localhost:3000/pages/developer/module.html` (edit: `pages/developer/edit-module.html?id=...`) |
| Subject Activities | `http://localhost:3000/pages/configurations/subject-activities.html` (add: `add-subject-activity.html`, view / edit: `edit-subject-activity.html?subject=...`) |
| Academic Year Mapping | `http://localhost:3000/pages/configurations/academic-year-mapping.html` |
| Institution Fee Type Mapping | `http://localhost:3000/pages/configurations/institution-fee-type-mapping.html` |
| Fee Import | `http://localhost:3000/pages/fee-import/fee-import.html` (page state in the URL: `?institute=&academicYear=`) |
| Create Superadmin | `http://localhost:3000/pages/configurations/create-user.html` |
| Product And Module Reports | `http://localhost:3000/pages/reports/product-and-modules-report.html` (its result opens in a popup: `pages/reports/interest-report.html?type=products or modules, institutionIds, fromDate, toDate`) |
| Module Usage Reports | `http://localhost:3000/pages/reports/module-usage-report.html` |
| Renewal & Fee Report | `http://localhost:3000/pages/reports/renewal-fee-report.html` |
| Course Master | `http://localhost:3000/pages/configurations/course-master.html` |
| Template Subcategory | `http://localhost:3000/pages/templates/template-subcategory.html` (deleted: `deleted-template-subcategory.html`) |
| Module Tutorial | `http://localhost:3000/pages/module-tutorial/module-tutorial.html` |
| General Settings | `http://localhost:3000/pages/general-settings/general-settings.html` |
| Student Counts | `http://localhost:3000/pages/student-counts/student-counts.html` (its eye icon opens `pages/student-counts/view-student-counts.html?organizationId=&institutionId=&contractYear=`: month-wise table + Daily Count offcanvas) |
| Sender & Entity Id | `http://localhost:3000/pages/configurations/sender-entity.html` |
| Document Header | `http://localhost:3000/pages/configurations/document-header.html` (deleted: `deleted-document-header.html`) |
| SMS Templates | `http://localhost:3000/pages/templates/sms-templates.html` (add: `add-sms-template.html`, view / edit: `edit-sms-template.html?id=...`) |
| Email Templates | `http://localhost:3000/pages/templates/email-templates.html` (add: `add-email-template.html`, view / edit: `edit-email-template.html?id=...`) |
| Content Pages | `http://localhost:3000/pages/templates/content-pages.html` (add: `add-content-page.html`, view / edit: `edit-content-page.html?id=...`, deleted: `deleted-content-pages.html`) |
| Message Credit | `http://localhost:3000/pages/configurations/message-credits.html` (add: `add-message-credit.html?institution=...`) |
| Certificate Mapping | `http://localhost:3000/pages/certificates-notifications/institution-certificate-mapping.html` (add: `add-institution-certificate-mapping.html`, view / edit: `edit-institution-certificate-mapping.html?id=...`) |
| Dynamic Templates | `http://localhost:3000/pages/templates/dynamic-templates.html` (add: `add-dynamic-template.html`, view / edit: `edit-dynamic-template.html?id=...`) |
| Institution Notification | `http://localhost:3000/pages/certificates-notifications/institution-notification.html` (add: `add-institution-notification.html`, view: `view-institution-notification.html?id=...`, deleted: `deleted-institution-notification.html`) |
| Organization / Institution | `http://localhost:3000/pages/organization/organization.html` (views: `?view=allOrganization|allInstitution|activeInstitution|inActiveOrganization`; add: `add-organization.html`; edit: `edit-organization.html?id=<organizationId>&instId=<institutionId or organizationId>`; bulk update: `organization-bulk-update.html`) |
| Dashboard card lists | `http://localhost:3000/pages/transactions/transaction-list.html?type=totalPoAmount` (all 21 Laravel types: totalPoAmount, totalReceivedAmount, totalPendingAmount, inactiveTotalPoAmount, inactiveTotalReceivedAmount, inactiveTotalPendingAmount, thisMonthTotalPoAmount, lastMonthTotalPoAmount, financialYearTotalPoAmount, overallTotalPoAmount, thisMonthTotalPaymentReceived, lastMonthTotalPaymentReceived, financialYearTotalPaymentReceived, overallTotalPaymentReceived, overdueForLastThirtyDays, overdueForLastNinetyDays, overdueForLastOneHundredEightyDays, overdueForBeyondOneHundredEightyDays, totalPaymentCollection, totalPaymentRenewal, totalPaymentConsolidated; opened by the dashboard cards; the collection types also take `&month=yyyy-MM` or `&allTime=true`; any other type shows nothing) |
| Transactions | `http://localhost:3000/pages/transactions/transaction.html?id_organization=<organizationId>&id_institution=<institutionId>` (from the book icon or the search box of the organization list; view: `view-transaction.html?id=<id>&type=poReceived|paymentReceived`; edit: `edit-transaction.html?id=<id>&type=poReceived|paymentReceived`) |
| Menu Permission | `http://localhost:3000/pages/configurations/service-module-permission.html` (add: `add-service-module-permission.html`, edit: `edit-service-module-permission.html?id=<roleId>`) |

## Folder structure

```
Java-Frontend-Axios/
├── index.html                    entry point: redirects to login or dashboard
├── .gitignore
├── pages/                        one HTML file per screen (markup only, no inline CSS or JS), grouped by module
│   ├── login.html, forgot-password.html, reset-password.html   (fixed URLs: Java e-mails and redirects link to them)
│   ├── dashboard.html            the dashboard (role switch: developer text or the service dashboard cards)
│   ├── configurations/           simple masters (religion, nationality, blood-group, ...), role, service-roles, subject, course-master,
│   │                             document-header, sender-entity, academic-year(-mapping), subject-activities, message-credits, service-module-permission (+ add / edit), service-employee (+ edit / deleted)
│   ├── templates/                sms-templates, email-templates, dynamic-templates, content-pages, template-subcategory (+ add / edit pages)
│   ├── certificates-notifications/   institution-certificate-mapping, institution-notification (+ add / edit / view / deleted pages)
│   ├── organization/             organization (list + views), add-organization, edit-organization (organization + its institutions), organization-bulk-update
│   ├── module-tutorial/          module-tutorial (add rows + list + edit panel + delete + status switch)
│   ├── fee-import/               fee-import (institute + academic year selects, sample download, fee file upload)
│   ├── general-settings/         general-settings (four Enable/Disable switches + Save Changes)
│   ├── student-counts/           student-counts (filters + count cards + institution-wise table + Export To Excel), view-student-counts (month-wise table + Daily Count offcanvas + two exports)
│   ├── reports/                  product-and-modules-report (+ interest-report, its popup result), module-usage-report, renewal-fee-report (dates + Type, results table with the Blade's 8 columns, Export To Excel)
│   ├── transactions/             transaction (search + ledger + export + add PO / payment forms), transaction-list (dashboard total lists), view-transaction, edit-transaction (PO received / payment received)
│   └── developer/                module, edit-module
├── assets/
│   ├── css/                      this project's own styles
│   │   ├── sidebar.css           sidebar component (every class starts with "app-")
│   │   ├── layout.css            content area next to the sidebar, page banner
│   │   ├── app-theme.css         the Laravel app's own overrides (copied as is)
│   │   └── auth/auth.css, templates/email-template.css, certificates-notifications/notification.css, organization/organization-list.css, organization-form.css, organization-edit.css, reports/interest-report.css, configurations/subject-activity.css, configurations/service-module-permission.css   (module CSS)
│   ├── img/
│   ├── vendor/                   third-party files copied from the Laravel dashboard (do not edit); js/exceljs.min.js is ExcelJS 4.3.0 (MIT, licence in js/exceljs.LICENSE.txt), loaded only by dashboard.html; js/exceljs-regenerator-shim.js (ours, one line) keeps it off eval, see docs/SECURITY_HEADERS.md
│   │   ├── css/                  corporate-ui-dashboard (Bootstrap 5 theme), sweetalert2, datatables
│   │   ├── js/                   popper, bootstrap, sweetalert2, moment, bootstrap-datetimepicker, chartjs (Chart.js 3.7.1, same file as the Laravel layout)
│   │   └── axios/                axios.min.js (ESM, pinned release), VERSION, LICENSE
│   └── js/app/
│       ├── core/                 axiosClient + httpClient (the ONLY HTTP code), endpoints (API paths), env (backend URL), config, tokenStore, storage, errors, notify, formUtils, dateUtils, textUtils
│       ├── data/                 one API file per Swagger resource, in a module folder (auth/, configurations/, templates/, certificates-notifications/, developer/, fee-import/, general-settings/, organization/, transactions/, dashboard/, reports/);
│       │                         shared at the root: createResourceApi, index, menuApi, institutionOptionApi, templateOptionApi
│       ├── business/             validation and rules, same module folders; shared at the root: createCrudService, createMasterService, createManySequentially, menuService, staticMenu
│       └── presentation/
│           ├── guards/           authGuard
│           ├── components/       shared UI: sidebar, navbar, userMenu, dataTable, popup, dom, masterPage, reportError, ...
│           └── pages/            one script per page, same module folders; the simple masters share components/masterPage.js
├── docs/                         project documents (see the table below); docs/STRUCTURE.md = module layout and old-to-new path map
└── README.md
```

## API endpoints and environments

- All backend API paths live in `core/endpoints.js` (`ENDPOINTS`), relative to `CONFIG.API_BASE_URL + CONFIG.API_VERSION`. To add an endpoint,
  add it there first, then use it in a `data/*Api.js` file. Never write an API path as a string anywhere else.
- `data/index.js` is the one-stop import: `import { religionApi, authApi } from '../data/index.js'`.
- The environment is chosen in `core/env.js`: set `ACTIVE_ENV` to one of the keys of `ENVIRONMENTS` (e.g. `local`, `qa`, `production`).
- To override it at runtime, put one of these before the module scripts in the page:
  `<script>window.APP_CONFIG = { ENV: 'local' }</script>` or `<script>window.APP_CONFIG = { API_BASE_URL: 'https://host/api' }</script>`.

## Architecture rules

Layers depend only downwards: `presentation` → `business` → `data` → `core`.

- Only `core/axiosClient.js` and `core/httpClient.js` talk to the network, using Axios (vendored ESM build in `assets/vendor/axios/axios.min.js`, version in `VERSION`, no CDN tag).
  `core/axiosClient.js` = the Axios instance + interceptors (bearer token, single-flight refresh on a 401, one retry, `ApiError` mapping).
  `core/httpClient.js` = the `api.get/post/put/patch/delete` methods that unwrap the `{success, message, data, errors}` envelope.
  To upgrade Axios, replace `axios.min.js` and `LICENSE` with the `dist/esm/axios.min.js` of a pinned release and update `VERSION`.
- DOM code lives only in `presentation/`, `core/notify.js` and `core/formUtils.js`.
- Browser storage is used only through `core/storage.js` and `core/tokenStore.js`.
- Reads resolve the envelope's `data`. Write calls from `createResourceApi` (create, update, remove, restore) resolve `{ data, message }`; show the
  server's `message` in the success popup and fall back to a fixed text when it is missing (the server omits empty fields).
- In a submit handler, release the busy button (`setBusy(button, false)`) before awaiting a popup, so the button never stays on "Submitting...".
- Server text is rendered with `textContent` only (never `innerHTML`). Use `presentation/components/dom.js` (`createElement`, `h`).
- Page names and storage keys live only in `core/config.js`; the backend URL per environment in `core/env.js`; API paths in `core/endpoints.js`. Build page links with `pageUrl('pages/<module>/x.html')`, never by hand.
- Never store or log the password; never log tokens.

## Shared pieces (use these before writing new code)

| Need | Use |
|---|---|
| Call an endpoint | `data/createResourceApi.js` (list, get, create, update, remove, deleted, restore, restoreAll) |
| Validation + payload for a form | `business/createCrudService.js` |
| Sidebar (static Laravel menu, see below) | `<aside id="sidebar" class="app-sidebar is-loading"></aside>` + `components/sidebar.js` |
| Breadcrumb + avatar menu | `<nav id="pageNavbar" data-page-title="Role"></nav>` + `components/navbar.js` |
| Logged-in user name, logout | `components/userMenu.js` (`data-bind="user-name"`, `data-action="logout"`) |
| List table (search, sort, page size, paging; responsive: columns that do not fit hide behind a "+" row button, no horizontal scroll) | `components/dataTable.js` |
| Success / warning / error popup | `components/popup.js` |
| Required check, letters-only input, busy button | `core/formUtils.js` |
| Login redirect, session-expired dialog, logout in other tabs | `guards/authGuard.js` + `components/sessionExpiredDialog.js` |

## Sidebar menu (temporary: static, same as Laravel)

The sidebar is a copy of `egenius-multitenant-dashboard/resources/views/ETPLSliderbar/sidebar.blade.php` (same labels, order, icons and submenus; items that are
commented out in the Blade are not included). It lives in `business/staticMenu.js`; `business/menuService.js` turns each Laravel route into a page of this project.

| Role (`whoami.role.label`, case-insensitive) | What the sidebar shows |
|---|---|
| `superadmin` | "Menu Permission" first, then the full list |
| `developer` | Only Module, Payment Gateway, Fee Category Label, Actual Fee Category Label |
| any other role | The full list: Dashboard, Organization/Institution, Users, Role, Transactions, Configurations (26 items), ..., Template Settings (2), Reports (4), Student Counts |

Like Laravel, the menu does not depend on permissions; each page decides what to show (edit icon from the row's `actions`).
Items whose page is not built yet are shown disabled with the tooltip "Coming soon".
To go back to the Java API menu later, set `MENU_SOURCE: 'api'` in `core/config.js` (the API code in `menuService.js` is kept).

## Authentication (Swagger "Auth" tag, Bearer tokens)

Auth works only with the shared Java endpoints under `/api/v1/auth`; tokens are sent as `Authorization: Bearer` (no cookies).

| Feature | Endpoint | Where |
|---|---|---|
| Login, logout | `POST /auth/login`, `POST /auth/logout` | `authService`, `loginPage.js`, `userMenu.js` |
| Token refresh on 401 (single-flight, one retry) | `POST /auth/refresh` | `core/httpClient.js` |
| Current user | `GET /auth/whoami` | `authService.getCurrentUser` |
| Forgot / reset password | `POST /auth/password/forgot` (guard `central` or `tools`), `POST /auth/password/reset` | `forgotPasswordPage.js`, `resetPasswordPage.js` |
| Session expired: sign in again on the same page, form data kept | `POST /auth/login` | `sessionExpiredDialog.js` |
| Logout / expiry in another tab leaves this tab too | - (browser `storage` event) | `authGuard.js` |
| Institute / academic-year dropdowns in the navbar | `POST /auth/switch` | `components/contextSwitcher.js`, `authService.switchContext` |
| "Logged in as an institution" banner and Return to admin | `POST /auth/impersonate` | `components/impersonationBanner.js`, `authService.loginAsInstitution` / `returnToAdmin` |

Notes: the "other tab" rule works for sessions saved with "Remember me" (localStorage); a session without it belongs to its own tab.
After signing in again from the expiry dialog the failed request is not repeated: the user presses the button again.
Not built yet (Swagger has them): `POST /auth/impersonate/handoff`, `GET /auth/profiles`, `/auth/defaults`, `/auth/tenant`, and the "Login as institution" button (it comes with the institution list, batch I1).

## Add a new screen (recipe)

1. Find the endpoints in the Swagger (`/v1/<resource>/etpl`) and the old Laravel Blade for the layout and labels.   `<module>` is one of `configurations`, `templates`, `certificates-notifications`, `developer`, `auth` (see `docs/STRUCTURE.md`); also add the `<module>` folder to the page's `../../assets` links.
2. `data/<module>/<name>Api.js` → `createResourceApi('/etpl/<resource>')`
3. `business/<module>/<name>Service.js` → `createCrudService(api, { validate, toPayload })` (same rules as the Blade form)
4. `pages/<module>/<name>.html`: copy `pages/configurations/service-roles.html` (markup only; the sidebar, navbar and tables are built by the components).
5. `presentation/pages/<module>/<name>Page.js`: build the table with `createDataTable`, the forms with the page's elements.
6. Add the Laravel route url → page in `menuUrlMap` (`business/menuService.js`), for example `'/etpl/religion': 'pages/configurations/religion.html'`. Pages not listed show as "Coming soon".

## Service Roles page (`pages/configurations/service-roles.html`)

Same layout as `ServiceManagement/serviceRole.blade.php`: banner + breadcrumb, "Add Role" card, "Role List" table, edit side panel.
Endpoints: `GET/POST /etpl/service-roles`, `GET/PUT /etpl/service-roles/{id}`.

- **Add Role:** the `+` button adds more rows; the API creates one role per call, so rows are sent one after another and every failed row
  is reported in the popup.
- **Role List:** server-side page size, search, sorting (Display Name, Role Label), numbered pagination.
- **Edit:** side panel; save sends `PUT`.
- Display Name and Role Label accept letters and spaces only (typing is filtered, like the old `onkeypress`).

Not done yet: the Laravel `checkServiceAccess('service-role', create|view|edit)` permission checks (edit is shown when the row's
`actions` list contains `edit`, or when the list is missing); delete (commented out in the Blade).

## Simple masters (batches M1 to M3)

| Page | Swagger resource | Fields sent |
|---|---|---|
| Religion, Nationality, Blood Group, Caste Category | `religions`, `nationalities`, `blood-groups`, `caste-categories` | `name` |
| Admission Type | `admission-types` | `type` (shown as "Label"), `displayName` |
| Division, Department, Designation, Standard, Standard Year | `divisions`, `departments`, `designations`, `standards`, `standard-years` | `name` |
| Room Type | `room-types` | `roomType` |
| Room Category | `room-categories` | `category` |
| Fee Category Label | `fee-category-labels` | `labels` (array): ONE `POST` creates all rows; edit sends `label` |
| Fee Category | `fee-categories` (+ `GET fee-categories/labels`) | `labelId`, `name`; ONE `POST` `{ categories: [...] }` creates all rows; sorts by `name` only |
| Fee Type | `fee-types` | `name`; ONE `POST` `{ names: [...] }` |
| Fee Heading | `fee-headings` (+ `GET fee-headings/categories`) | one category select + one text box of comma separated headings (no `+` rows, as the Blade): ONE `POST` `{ feeCategoryId, names: [...] }`; edit sends `{ name }` with the category read-only |
| Academic Year | `academic-years` | `name`, `fromDate`, `toDate` (yyyy-MM-dd; the page uses native date inputs) |
| Roles | `roles` (+ `GET roles/role-labels`) | create: `label`, `displayName`, `visible` (boolean); edit: `label`, `displayName` |
| Subjects | `subjects` (+ `GET subjects/types`) | `typeId`, `name`; ONE `POST` `{ subjects: [...] }` creates all rows |
| Staff Subcategory | `staff-sub-categories` (+ `GET staff-sub-categories/staff-categories`) | `staffCategoryId`, `name` |

Options of `masterPage.js`: `capitalize` (PHP ucwords in the list) and `lettersOnlyOnEdit` (Division: the edit panel accepts only letters and spaces, as in the Blade).
More options (batch R1 and Academic Year): field `kind` `date` / `choice` / `select` (a `<select>` filled from `service.loadOptions(name)`, which
calls the Swagger option endpoint), `columns` (list columns that differ from the fields), `editFields`, `canEdit(item)` and `noActionText` (Roles: no edit icon and a
"No Action" badge for default roles). `createMasterService` options: `updateFields`, `toCreatePayload`, `toUpdatePayload`, `createBatch`, `optionLoaders`.
Single-form pages (Academic Year Mapping: no `#masterRowTemplate`; Course Master: no `#editForm`) use the same `masterPage.js`; more options: field `inputName`, column `node(item)`, `deletable`, `keepRowIds`, `idInputName`, `editValues(item)`. `createMasterService` also takes `batchCounts` (reads `{ inserted, existing }` of a batch POST; existing rows are shown as an "already exists" warning).
More options: field `editInputName` (edit panel name differs from the add rows) and `addedRowTitle` (title the Blade's JavaScript gives the select of an added row).
Pages with dates or dropdowns load the Blade's plugins: jQuery 3.7.0 and bootstrap-select 1.14.0-beta2 from the same CDN files as the Blade layout, and `moment`,
`bootstrap-datetimepicker` and `bootstrap-select.css` copied from the Laravel dashboard into `assets/vendor`. Only `presentation/components/formPlugins.js` talks to jQuery.
Dates are typed or picked as DD/MM/YYYY and sent as yyyy-MM-dd. The add-row markup follows the Blade's JavaScript (`section_N`, `col-1`, `select-required`, `totalCount`).
The Blades of Fee Category, Fee Type and Fee Heading have their delete icon commented out, so it is not built (the API has `DELETE /{id}`; `remove()` is still in the data layer). A service may return `message` in the add result when one call created every row (Fee Category Label); the popup then shows that server text.

Religion, Nationality, Blood Group, Caste Category, Admission Type and the pages above share one page script,
`presentation/components/masterPage.js` (add form with `+` rows, list table, edit side panel), and one service factory,
`business/createMasterService.js` (required, at most 255 characters). Each page has only its HTML, a short page script, a service and an API file.
Endpoints: `GET/POST /etpl/<resource>`, `GET/PUT /etpl/<resource>/{id}`. Delete is commented out in the Blades, so it is not built.
An "already exists" answer (409) is shown as a warning, like the Blade's `exist` signal.

## Modules and Subject Activities (batch R1)

Pages that do not fit the repeater-plus-side-panel shape of `masterPage.js` have their own page scripts but reuse the shared parts:
`components/repeater.js` (the Blade's "+ / x" rows, also used by `masterPage.js`), `components/selectOptions.js`, `components/formPlugins.js`
(datetimepicker, bootstrap-select, jQuery UI autocomplete, tooltips), `popup.confirmDelete()` and `createMasterService` (fields can be `optional` and have their own `maxLength`).

| Page | Endpoints (`/v1/<resource>/etpl/...`) | Notes |
|---|---|---|
| Modules (`module.html`, `edit-module.html?id=`) | `modules`, `GET modules/options` (parent dropdown) | Add form + list with delete; a separate edit page. The Blade has no reorder feature. `priority` is not on the Blade's form; the edit call sends back the value it loaded. |
| Subject Activities (`subject-activities.html`) | `subject-activities` (list, `DELETE /{subjectId}` removes all activities of a subject) | Add New, View (edit page) and Delete icons |
| Add (`add-subject-activity.html`) | `GET subject-activities/subjects` (search, 2+ letters), `POST subject-activities` | The subject is chosen in the page itself (the Blade reloads with `?subject=`) |
| View / edit (`edit-subject-activity.html?subject=`) | `GET/PUT subject-activities/{subjectId}`, `DELETE subject-activities/activities/{activityId}` | Read-only until Edit; saved activities are renamed (id sent), new ones added |
| Academic Year Mapping (`academic-year-mapping.html`) | `academic-year-mappings` (list, `GET/PUT /{id}`, `POST`), `GET options/institutes`, `GET academic-years` (dropdowns) | One add form (no `+` rows), edit side panel with the institute read-only, default year badge. `deleted`, `restore` and `DELETE` exist in the Swagger but not in the Blade, so they are not built |
| Institution Fee Type Mapping (`institution-fee-type-mapping.html`) | `institution-fee-type-mappings` (list, `POST` `{ institutionId, feeTypeIds[] }`, `DELETE /{id}`), `GET institution-fee-type-mappings/fee-types` and `GET options/institutes` (dropdowns) | Add card (institute + multi-select fee types, one POST) above the paged list; delete only, with confirm. Own page script (`institutionFeeTypeMappingPage.js`, not `masterPage.js`: multi-select, popup before reset). `PUT`, `deleted`, `restore` and the `institutionId` filter exist in the Swagger but the Blade has no screen for them (edit pencil commented out), not built. |
| Fee Import (`fee-import.html?institute=&academicYear=`) | `GET options/institutes` (institute dropdown), `GET fee-import/academic-years?institutionId=` (`[{ id, name, defaultYear }]`, shown as `name (Yes/No)`), `GET fee-import/sample?institutionId=&academicYearId=` (Excel Blob, saved as `sampleFee.xlsx`), `POST fee-import` (multipart, one part `file` -> `{ imported, skipped: [{ row, reason }] }`) | Two selects (the choice is kept in the URL); the Import Fees card shows only when both are in the URL: Download Sample File, one `.xlsx` Dropify box, Submit. Skipped rows (not in the Laravel app, which is all-or-nothing) are listed under the form and the page is not reloaded then. Not built: the Blade's flash popups and `GET /etpl/fee-export` (no API) |
| Product And Module Reports (`product-and-modules-report.html`, route `/etpl/product-and-modules-report`) + result (`interest-report.html?type=&institutionIds=&fromDate=&toDate=`) | `GET options/etpl/institutes` (institute dropdowns), `GET reports/etpl/interested-products` and `GET reports/etpl/interested-modules` (`institutionIds` sent as repeated keys, `fromDate`, `toDate` as `yyyy-MM-dd`) -> `{ generatedAt, rows: [{ institution, item, user, contactNo, email, ... }] }` | Two radios show one card each (the other form is reset); the four Swal checks of the Blade; Submit opens the result page in the `print_popup` window (1000x800, opened inside the click). The result page copies the Blade partial: title row, `Generated Time : dd/mm/yyyy hh:mm:ss` (from `generatedAt`), headers, ucwords on institution and product / module, `Export To Excel` (client-side `.xls` of `#tblData`, file `other-product-report` / `other-module-report` + `dmYhi`). No rows: title and headers only. Needs `repeatArrayParams` in `core/httpClient.js` |
| Module Usage Reports (`module-usage-report.html`, route `/etpl/module-usage-report`) | `GET reports/etpl/module-usage` (institute cards), `GET reports/etpl/module-usage/{institutionId}` (detail) | Search box filters the cards in the browser; a card click opens the offcanvas `Module Usage List Of {name}` with the table (`S.N.`, `Module` = `moduleName`, `Category`, `Ageing`, `Days`; search, order by Days). Error: red popup `An error occurred while fetching the data. Please try again.`. `Export To Excel` is built (awaiting browser test): saves every row of the open institute's table (search and paging ignored), columns Module to Days (no S.N.), as `moduleUsageReport.xlsx`, sheet `Sheet1`, thin black borders, through the vendored ExcelJS and `saveTableAsXlsx` |
| Renewal & Fee Report (`renewal-fee-report.html`, route `/etpl/institution-renewal-fee-report`) | `GET reports/etpl/institution-renewal-fees?dateFrom=yyyy-MM-dd&dateTo=yyyy-MM-dd&type=` (one call; `type` is sent only for Renewal Due (`renewal`) and Fee Collected (`collection`), left out for All) | The Blade's page: Date From / Date To (DD/MM/YYYY) + Type select (All / Renewal Due / Fee Collected), Submit (`Loading...`), `Report Results - {type} (from to to)` card, table S.N., Organization, Institution, Renewal Due Date, Renewal Due Amount, Total Fees Collected, TDS, Final Amount Collected (amounts right-aligned, `₹` en-IN, rounded), search / order / paging, Export To Excel (`institution-renewal-fee-report.xlsx`, sheet `Sheet1`, the 8 columns, every row, thin borders). The server filters by Type and orders by organization then institute (the page keeps that order); the page maps each row like Laravel's controller: organization / institution in ucwords, `renewalDueDate` as d/m/Y or `-`, amounts as numbers (0 when null). Non-superadmins see their business-associate hierarchy (server side). No organization call and no organization field. A failed call (e.g. 400 `BAD_DATE_RANGE`, 403, 500) shows the server message in a red popup and no table. `institutionId` and `institutionStatus` are returned but not shown (not in the Blade). Awaiting browser test (see `docs/MODULE_CHECKLIST.md` R3) |
| Create Superadmin (`create-user.html`, route `/etpl/create-user`) | `institution-users/etpl` (paged list `page`, `size`, `sort` createdAt / name / staffUid, `search`; `POST` `InstitutionUserRequest`), `GET institution-users/etpl/organizations`, `.../institutes?organizationId=`, `.../genders` (dropdowns), `GET pincodes/{pincode}` (pincode autocomplete) | Add form (organization, dependent default institution, names with letters-only keys, two DD/MM/YYYY date pickers sent as yyyy-MM-dd, gender, phone / pincode digits only, pincode fills post office / taluk / district / city / state) + list whose Action column is the Blade's static "No Action" badge. The server sets role superadmin and category TEACHING, so the Blade's hidden staffRoll / staffCategory / staffSubcategory are not sent. `GET/PUT/DELETE /{id}` exist in the Swagger but the Blade has no screen for them. The pincode suggestions come from the shared `components/postOfficeSearch.js` (also used by the organization pages) |
| Course Master (`course-master.html`) | `course-masters` (list, ONE `POST` `{ rows: [...] }` -> `{ inserted, existing }`, `DELETE /{id}`) | Five free-text inputs per `+` row, delete icon; no edit (commented out in the Blade). The lookup endpoints (`combinations`, `courses`, `streams`, `institution-types`, details) are not used because the Blade has no dropdowns |
| Template Subcategory (`template-subcategory.html`) | `template-subcategories` (list, get, `POST` `{ rows: [...] }` -> `{ created, duplicates }`, `PUT`, `DELETE`), `GET template-subcategories/deleted`, `POST template-subcategories/{id}/restore`, `POST template-subcategories/restore-all`, `GET options/template-categories` | Repeater rows + edit side panel + delete. Deleted records: Laravel has the routes (`template-subcategory-deleted-records`, `restore/{id}`, `restore-all`) but no view or link, so `deleted-template-subcategory.html` copies the Deleted Document Header screen (a "Deleted Records" button on the list, restore per row (shown for `restore` or `create` actions), Restore All with the server message; design additions) |
| Module Tutorial (`module-tutorial.html`, route `/etpl/module-tutorial`) | `module-tutorials/etpl` (paged list `page`, `size`, `sort` title / createdAt, `search` on title; `POST` `{ tutorials: [{ moduleId, title, url, tutorialType DOCUMENT / VIDEO, accessFor WEB / APP }] }` -> `{ created[], alreadyExisting }`; `GET /{id}`; `PUT /{id}`; `DELETE /{id}`), `PATCH module-tutorials/etpl/{id}/status` (answers the new status), `GET module-tutorials/etpl/modules` ([{ id, name }], the Module dropdown) | Built 2026-12-15, awaiting browser test. Built with `masterPage.js` (new backward-compatible options `deleteClass`, `statusSwitch`; `createMasterService` option `existingMessage`). "Add Module Tutorials" repeater (+ / x), "Module Tutorials List" (Module, Module Title, URL as text, Type and Access For as the API text DOCUMENT / VIDEO / WEB / APP like the Blade), edit panel, delete (confirm), Active / Inactive switch (confirm, PATCH, the switch follows the answer, list reloads). Differences from the Blade's client-side DataTable: the list is paged by the server, the search matches the title only, only Module Title is sortable (Swagger sorts by title / createdAt), and INACTIVE rows are listed with the switch off (the Blade lists every row too). 409 DUPLICATE is a warning popup; `alreadyExisting` > 0 adds "N already existing module tutorials were skipped." to the added count. No permission check (none exists in this project); the pencil, trash and switch follow the row `actions` list when present (`edit`, `delete`, `toggle-status` or `create`; values unconfirmed), otherwise they are shown. The `moduleId` list filter has no Laravel screen and is not used. Needs confirmation: module option `name` = Laravel `display_name` |
| General Settings (`general-settings.html`, route `/etpl/general-settings`) | `GET general-settings/etpl` (`{ id (null before the first save), helpDeskSection, paymentReminderSection, otherProductSection, missedOutModulesSection }`, true = SHOW), `PUT general-settings/etpl` (the same four booleans; adds the row the first time, updates after) | Accounts card with four switches (Payment Reminder, Help Desk, Other Products, Missed Out Modules), each with its Enabled / Disabled text, and Save Changes (Submitting... + spinner; green popup with the server message, then page reload). Without a saved row (`id` null) all four show Disabled. Not built: the Blade `checkServiceAccess(general-settings, create)` check (this project has no permission check); Laravel routes `POST/DELETE /etpl/general-settings/{id}` (nothing in the Blade calls them; the API has no delete) |
| Student Counts (`student-counts.html`, route `/etpl/student-counts`; `view-student-counts.html?organizationId=&institutionId=&contractYear=`, route `/etpl/view-student-counts/{org}/{inst}/{year}`) | `GET student-counts/etpl` (organizations, institutes, contract years), `GET .../overall` (three cards), `GET .../institutions?organizationIds=`, `GET .../contract-years?organizationIds=&institutionIds=`, `GET .../institution-wise?organizationIds=&institutionIds=&contractYears=`, `GET .../{organizationId}/{institutionId}/{contractYear}/months`, `GET .../months/{month}` (yyyy-MM) | The three array filters are sent as repeated keys. Organization change reloads the institutes (all chosen), then the contract years (oldest first, the present year chosen), then the table; search / order / paging of the three tables and the three Export To Excel files (`StudentCounts.xlsx`, `Monthwise_Student_Count.xlsx`, `Datewise_Student_Count.xlsx`) work on the loaded rows (`saveTableAsXlsx` options: sheet name, title rows, serial header, bold header, centred cells, column width). The Blade shows no message for a month list without rows (no PO / year before the first PO), so none is shown. `storestudentcount` (a cron job) has no screen. |
| Sender & Entity Id (`sender-entity.html`) | `sender-entities` (list, get, `POST` `{ rows: [...] }`, `PUT`) | Repeater rows + edit side panel; the Blade has no delete button. `deleted` / `restore` not in the Blade |
| Document Header (`document-header.html`, `deleted-document-header.html`) | `document-headers` (list, get, `POST` `{ names: [...] }` -> `{ created, duplicates }`, `PUT { name }`, `DELETE`), `GET document-headers/deleted`, `POST document-headers/{id}/restore`, `POST document-headers/restore-all` | Repeater rows + edit side panel. Deleted records: Laravel has the routes (`document-header-deleted-records`, `restore/{id}`, `restore-all`) but no view or link, so `deleted-document-header.html` copies the Deleted Content Pages screen (a "Deleted Records" button on the list, restore per row (shown for `restore` or `create` actions), Restore All with the server message; design additions) |
| SMS Templates (`sms-templates.html`, `add-sms-template.html`, `edit-sms-template.html?id=`) | `sms-templates`, `GET options/institutes`, `options/sender-ids`, `options/sms-modules`, `GET template-tokens?module=&instituteId=` | CKEditor from the CDN (as the Blade layout), "Select Variables" dropdown inserts `[#token#]`; the edit page is read-only until Edit; the institute cannot be changed |
| Email Templates (`email-templates.html`, `add-email-template.html`, `edit-email-template.html?id=`) | `email-templates`, `GET options/sms-modules`, `options/roles`, `template-tokens?module=` | Same approach as SMS (shared `templateListPage.js`, `templateFormBehaviour.js`, `richTextEditor.js`); `actionTrigger` is not in the Blade: sent as `ON_ACTION` on add, kept as saved on update |
| Content Pages (`content-pages.html`, `add-content-page.html`, `edit-content-page.html?id=`, `deleted-content-pages.html`) | `content-pages`, `POST content-pages/{id}/toggle-status`, `GET content-pages/deleted`, `POST content-pages/{id}/restore`, `POST content-pages/restore-all`, `GET options/institutes` | Active / Inactive switch asks for confirmation; the Blade's page slug is shown but not sent (not in the Swagger). Deleted pages: Laravel has the routes (`content-pages-deleted-records`, `restore/{id}`, `restore-all`) but no view or link, so `deleted-content-pages.html` copies the Deleted Employees screen (a "Deleted Records" button on the list, restore per row, Restore All with the server message; design additions) |
| Message Credit (`message-credits.html`, `add-message-credit.html?institution=`) | `message-credit-details` (list, `POST` add credits), `GET options/institutes` | List shows institute and credits left only. NOT built (no Swagger fields): institute / date filters, Export To Excel, Assigned / Message Count / Used columns, the View page `institutionMessageCredit` |
| Certificate Mapping (`institution-certificate-mapping.html`, `add-...`, `edit-institution-certificate-mapping.html?id=`) | `institution-certificate-mappings` (list, get, `POST`, `PUT`, `DELETE`), `GET .../tokens?institutionId=` (entity tokens + manual tokens), `GET options/institutes`, `GET dynamic-templates` (all pages, size 100) and `GET dynamic-templates/{id}` (template content) | Edit page read-only until Edit; choosing a template fills the editor; the two token dropdowns insert `[#entity.column#]` / `[$token]`. `serialNumberFormat` is not on the Blade's form: sent back as loaded. `deleted` / `restore` are in the Swagger but not in the Blade, so they are not built. Certificate sizes are a fixed list (`CERTIFICATE_SIZES` in `certificateMappingService.js`) |
| Dynamic Templates (`dynamic-templates.html`, `add-dynamic-template.html`, `edit-dynamic-template.html?id=`) | `dynamic-templates` (list, get, `POST`, `PUT`, `DELETE`), `GET options/template-categories`, `GET options/template-subcategories?categoryId=` | Shares `templateListPage.js`, `richTextEditor.js` and `initEditToggle` with the SMS / email pages. The Blade has no tokens dropdown, so `template-tokens` is not used; `deleted` / `restore` / `restore-all` are not in the Blade, so they are not built. Changing the category reloads the subcategories and leaves none selected |
| Institution Notification (`institution-notification.html`, `add-institution-notification.html`, `view-institution-notification.html?id=`, `deleted-institution-notification.html`) | `institution-notifications` (list, `?deleted=true`, get, `POST` multipart, `DELETE`), `GET modules/institution-modules?institutionIds=`, `GET options/institutes`, `GET options/roles` | Add: Dropzone attachments (CDN, as the Blade layout), access fields shown only for read recipient YES, comment users only when comments are YES. Deleted records list has no actions (no restore in the Swagger). The five record pages (viewed / liked / unliked / commented / unviewed) are not built; the count cards on the view page have no link. The YES / NO choices are a fixed list in `institutionNotificationService.js` |
| Service Menu Permission (`service-module-permission.html`, `add-service-module-permission.html`, `edit-service-module-permission.html?id=<roleId>`) | `service-module-permissions` (`GET` list, `GET /form`, `GET /{roleId}`, `POST`) | Laravel route `/etpl/service-module-permission`. The list is not paged by the API: search, sort and paging are done in `serviceModulePermissionService.js` and feed `createDataTable`. Add / edit share one accordion grid (`serviceModulePermissionGrid.js`) and one submit helper; every module row is sent in the `POST` with its checked actions (the Blade's `viewOwn` is the API's `view_own`); an action the grid has no box for (`import`) is kept as loaded. Edit shows the role read-only. Delete / deleted / restore are not in the Swagger (the Blade's delete is commented out), so they are not built |
| Users / Service Employee (`service-employee.html`, `edit-service-employee.html?id=`, `deleted-service-employee.html`) | `service-employees` (paged list, `GET /{id}`, `POST`, `PUT`, `DELETE` = soft delete, `POST /{id}/toggle-status`, `GET /deleted`, `POST /{id}/restore`, `POST /restore-all`), `GET options/service-roles`, `options/service-employees` | Laravel routes `/etpl/service-employee`, `/etpl/service-employee/{id}`, `/etpl/service-employee-update-status`. Add card + list (server-side search; sort by Employee ID / Name only, because the Swagger sorts by name, employeeId, email, createdAt); edit, delete and the Active/Inactive switch are shown per the row's `actions`. Add and edit share `serviceEmployeeForm.js`. The Blade's Password field is not built: the Swagger request has no password (the server sets a random one and mails a link). Reporting Manager and Employee Role are required, as in the Blade (`required`). Deleted employees: there is no Blade, so `deleted-service-employee.html` reuses the Users list card (heading "Deleted Employee List", Back and Restore All buttons, a restore icon per row) and is opened from a "Deleted Records" button on the Users list (the button and that page are design additions). The profile page (`editEmployeeProfile`) is only a change-password form and the Swagger has no logged-in change-password endpoint, so neither is built |
| Organization / Institution (`organization.html`, `add-organization.html`, `edit-organization.html?id=&instId=`, `organization-bulk-update.html`) | `organizations` (paged list with `view`, `counts`, `GET/PUT /{id}`, `POST` multipart `data` + files, `designations`, `bulk-update`, `bulk-update/sample`), `institutes` (`GET` list by organization, `GET/PUT /{id}`, `POST` multipart), `organization-managements` / `institution-pocs` `DELETE`, `pincodes/{pincode}`, `modules/options`, `dynamic-urls/check|generate`, `public/business-associates`, `auth/impersonate/handoff` | Laravel routes `/etpl/organization`, `/etpl/organizationInstitution/{status}`, `/etpl/organization/create`, `/etpl/organization/{id}/{instId}`, `/etpl/organization-bulk-update`. Multipart bodies come from `data/multipartBody.js`; the sample Excel is downloaded through the API (`responseType: 'blob'`, `components/fileDownload.js`). Login Access uses the handoff code and opens the institution's own domain in a new tab. The search box and the book icon open the Transactions page. Institution course rows use `course-masters/boards` and the cascading course-master lookups, and `DELETE institution-courses/{id}`. Left out because the Swagger has no API: column sorting, the institution status switch, payment reminder switch, balance badges, the organization URL Type / dynamic subdomain block and the Business Associate select on add. The deleted / restore institution endpoints have no Laravel screen and are not built |
| Dashboard (`dashboard.html`) | `dashboard/etpl/institution-summary`, `dashboard/etpl/po-received-summary`, `dashboard/etpl/payment-received-summary`, `dashboard/etpl/overdue-summary`, `dashboard/etpl/payment-collection-summary?month=yyyy-MM` (or `?allTime=true`, the Overall Summary button), `dashboard/etpl/associate-transaction-overview?month=`, `associate-renewal-overview?month=`, `associate-transactions?businessAssociateId=&month=`, `associate-renewals?businessAssociateId=&month=` (all `GET`, parameters optional, no month = all time) | Laravel route `/etpl/dashboard` (`ETPLUsersAuthController::dashboard`): role label `developer` shows the text "Developer Dashboard" and calls nothing, every other role gets the service dashboard. Built: the Active / Inactive institution cards (the two Institution cards link to the Organization list views; every amount card links to its list), the Renewal & Fee Report card (links to `pages/reports/renewal-fee-report.html`), the PO Received cards (This Month, Last Month, This Financial Year, Overall), the Payment Received cards (same four periods), the Over Due cards (Last 30 Days, Last 31 to 90 Days, Last 91 to 180 Days, Beyond 180 Days; added 2026-12-18) and the Collection Overview (month picker, Overall Summary button = `?allTime=true`, heading, Collection / Renewal / Consolidated cards whose links carry `&month=` or `&allTime=true`, pie chart), then the Monthly Transaction Overview and Monthly Renewal Overview blocks (`presentation/pages/dashboard/associateOverview.js`, one module for both; source: the Laravel `dev` branch, where both are shown; the local Laravel checkout has the renewal block commented out: own month picker and "Overall Summary" button, heading, table with search / order / paging, Grand Total row, and an offcanvas with the institutes of the clicked associate or of every associate; the transaction offcanvas has View Ledger, the institute name links to `pages/organization/edit-organization.html`). The four Export To Excel buttons save the whole table (search and paging ignored) as `.xlsx` through the vendored ExcelJS and `saveTableAsXlsx` in `presentation/components/fileDownload.js` (the renewal buttons use the same file names as the transaction ones, as the Blade does). The Renew button of the renewal offcanvas is not built (no renew flow on the ledger page), so its Action column is empty. Money is shown like the Blade (rupee sign, en-IN grouping, rounded). Each section loads on its own; a failed section shows "-" in its cards and the error popup. Built 2026-12-18, awaiting browser test: the new cards and lists (see the Dashboard card lists row). `dashboard/etpl/renewal-overview`, `payment-overview` and `invoice-overview` have no Laravel screen and are not used |
| Transactions (`transaction.html?id_organization=&id_institution=`, `view-transaction.html?id=&type=`, `edit-transaction.html?id=&type=`) | `transactions/etpl/ledger?organizationId=&institutionId=` (logged in: superadmin everything, the others their hierarchy's POs and own payments), `po-received/etpl` (`POST` multipart `data` + `poAttachment`), `po-received/etpl/{id}` (`GET`, `PUT` multipart `data` + `poAttachment`), `payments-received/etpl` (`POST` JSON), `payments-received/etpl/{id}` (`GET`, `PUT` JSON), `module-tutorials/etpl/modules` (Module dropdown of the add PO form), `organizations/search`, `organizations/{id}`, `institutes/{id}` | Laravel routes `/etpl/transactions`, `/etpl/transaction-details/{id}/{type}`, `/etpl/edit-transactions/{id}/{type}`. Ledger: one row per PO instalment and per payment, with view / edit / attachment links, and Export To Excel (`organizationInstitutionLedger.xlsx`, sheet `Sheet1`, columns Date to Balance, every row whatever the search and page, through the vendored ExcelJS and `saveTableAsXlsx`). Add forms (built 2026-12-15, awaiting browser test): the Payment Received / PO Received radio pair shows the Blade's two forms when an organization and an institute are chosen; they share `presentation/pages/transactions/transactionForm.js` with the edit page (add mode); after the success popup the page reloads (the Blade's `location.reload()`); a 400 / 409 shows the server text in a popup. The add forms are not shown for an organization alone (the create API needs an institute). The page has no permission check (none exists in this project; Laravel's `checkServiceAccess` create / view / export / edit parts are always shown). Deviation from Laravel (decided by the product owner): the PO forms (add and edit) limit every amount (Net Contract Value, GST, instalment Net Amount / GST) to 12 digits before the decimal point and 2 after, while typing, pasting and on submit (field error "Enter at most 12 digits before the decimal point and 2 after."); Total Contract Value and instalment Gross Amount are rounded to 2 decimals and written as plain text (141600, not 141600.00 or an exponent). Laravel has no such limit. Second small deviation (approved): while Submit / Update of a PO form is grey because the instalments do not add up, a red hint under the button says "Instalment gross amounts (₹x) must add up to the Total Contract Value (₹y)." (en-IN, paise only when present; hidden when they match, without instalment rows or without a total). Left out because the Swagger has no API: the institution PO table with Renew (needs a PO list per institute with an `isRenewed` flag), the List of all Transactions table, deleting a PO or payment (no row id known to be a PO / payment id) and the `/etpl/transactions/{type}` dashboard tables other than the three total lists. `transactions/etpl/ledger/export` has no Laravel screen (the Blade's server export form is commented out) and is not used. `payment-collections` (invoice payments with cancellation approval) has no Laravel screen and is not used |
| Dashboard card lists (`transaction-list.html?type=<Laravel type>`, 21 types) | `dashboard/etpl/po-amounts?period=&status=`, `received-amounts?period=&status=`, `pending-amounts?status=`, `overdue-amounts?range=`, `collection-amounts?kind=&month= | allTime=true`, `consolidated-amounts?month= | allTime=true` (all `GET`, each `{ grandTotal, rows }`; need the "transactions" view permission, otherwise 403 and the page shows the server message; no permission check on the page), `DELETE po-received/etpl/{id}` (PO rows) | Laravel route `/etpl/transactions/{type}` (`TransactionsController::indexDetails`), every `{type}` section of `Transactions/transaction`. Built 2026-12-18 (the three first types 2026-12-14), awaiting browser test: header from `indexDetails` (the Laravel typo "Last 31 to 91 Days Overdue List" is kept), red grand-total badge = `grandTotal` ("To be collected: " on the pending lists), table with search, ordering and paging in the browser (column widths of the Blade), organization / institution names linking to `edit-organization.html`, money like the Blade (rupee sign, en-IN grouping, rounded), dates as d-m-Y, Ageing as "n days", Type badge on the collection lists, Back button on the collection and consolidated lists. Row actions only where the row has the field: PO rows (id = the PO id): View, View Ledger, Edit, Download (`attachmentUrl`), Delete (confirm, `DELETE po-received/etpl/{id}`, the server message, reload); every other row: View Ledger. Not built (no API / no field): View / Edit / Delete on received, payment received and collection rows (the Swagger does not say the row id is a payment id), Download on those rows (no `attachmentUrl`). Needs confirmation from the Java team: the row id of `received-amounts` / `collection-amounts`; which institutes count (active, inactive, any) and whether deleted or cancelled payments are left out; the financial year; how overdue is computed (payments go to the oldest instalments first); Overall (`allTime=true`) against Laravel `selectedDate=null` (Laravel reads the text "null" as every month, so they match) |

`core/httpClient.js` passes a `FormData` body to Axios untouched, and Axios sends it as multipart (it drops the JSON Content-Type so the browser adds the boundary); only the notification create call uses it. `core/textUtils.js` holds `capitalizeWords` (PHP ucwords) and the other small text helpers; `core/dateUtils.js` has `formatDisplayDateTime` (d/m/Y h:i:s A).

jQuery UI (autocomplete) is loaded from the same CDN files as the Blade layout, only by the add page.

## Still unverified with the Java team

- Refresh response body fields of `POST /auth/refresh`.
- How to tell a central admin from an institute user, and the exact super-admin role value.
- The API menu `url` values (only needed when `CONFIG.MENU_SOURCE` is switched back to `'api'`).
- Sortable field names for `sort=` (`displayName`, `label`) and the values inside a row's `actions`.
- The central menu from `/menu/central` follows the old service dashboard, not the Laravel sidebar; that is why the sidebar is static for now.

## Tests

No test runner is part of the project. Pure logic and the pages were checked with Node 18 (`node --input-type=module --check` for syntax)
and throw-away jsdom scripts outside this folder that run the pages against a local fake server (never the real QA server): the 401 -> refresh -> single-retry flow, the multipart notification create, and the list, add and edit / view pages of Certificate Mapping, Dynamic Templates and Institution Notification. Always test login, logout and the pages in a browser before relying on them.

## Documents (`docs/`)

| File | Purpose |
|---|---|
| `docs/MODULE_CHECKLIST.md` | Order of work, one batch at a time: each module with its Swagger resource, Blade file and status |
| `docs/BLADE_API_PROGRESS.md` | One row per Laravel sidebar page: Java API available?, page built in this project?, status and summary percentages |
| `docs/MIGRATION_TRACKER.xlsx` | Excel tracker: one row per Add / Edit / Delete of each Laravel submodule, with the Laravel route, Java API yes/no, developer, status and dates (dropdowns, filters, summary sheet) |
| `docs/PENDING_BLADE_PAGES.md` (the source folder also has a `.pdf`; not copied) | The 4 pages that have a Java API but are not built yet, plus the 19 blocked pages  |
| `docs/COMPLETED_BLADE_PAGES.md` (the source folder also has a `.pdf`; not copied) | The Blade pages already built with their Java endpoints |
| `docs/AUTH_IMPLEMENTATION.md` | One document for everything implemented for authentication: features, files, storage, open items, how to test |
| `docs/AUTH_TASKS_STATUS.md` | Auth task sheet (P1-P13, W1-W11): done, to do, and the questions that need an answer |
| `docs/BROWSER_TEST_SHEET.md` | How to run the site locally and test every auth and page feature, with a pass / fail sheet (W10) |
| `docs/SECURITY_HEADERS.md` | CSP and security headers to set at the host (W9) |
| `docs/XSS_REVIEW.md` | Review of how server text reaches the page (W11) |
| `docs/BATCH_PROMPTS.md` | Ready-to-paste prompts: the shared rules and one `TASK:` block per remaining batch (in the order to run them) |
| `docs/INTEGRATE_MODULES_PROMPT.md` | The prompt (rules, steps, checks, report format) used to build a batch of screens from the Blade files |
| `docs/JAVA_FRONTEND_IMPLEMENTATION_PLAN.md` | Original plan for the layered structure (see its status note: axios is back as a vendored ESM module, pages moved to `pages/`) |
| `docs/AGENT_TASK.md` | The brief of the first task (login, sidebar, token refresh); kept for reference |
| `docs/STRUCTURE.md` | Module folder layout and the old-to-new path map of the restructure |

Related Laravel documents (read only): `egenius-multitenant-dashboard/docs/API_COMPARISON.md` lists which Laravel routes have a Java endpoint.
