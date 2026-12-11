import { ApiError } from '../../core/errors.js';
import { moduleApi } from '../../data/developer/moduleApi.js';
import { instituteApi } from '../../data/organization/instituteApi.js';
import { organizationApi } from '../../data/organization/organizationApi.js';
import { organizationLookupApi } from '../../data/organization/organizationLookupApi.js';

// Institution section of the edit organization page (Blade: editOrganizationInstitution, InstitutionController::store).
// Swagger: InstitutionRequest / InstitutionDetail.
//   values = { organizationId, name, pincode, postOffice, taluk, district, address, city, state, country, contact, landline, email,
//              useCustomUrl, useDynamicUrl, websiteUrl, dynamicUrl, gstNumber, panNumber, streamWise ('YES' | 'NO'), category,
//              pocs: [{ id, name, designation, phone, email }], modules: [id], businessAssociateId,
//              appVersion, appUrl, appForceUpdate ('true' | 'false'), iosVersion, iosUrl, iosForceUpdate, senderId, entityId,
//              courses: [{ id, boardUniversityId, institutionTypeId, courseId, streamId, combinationIds: [id], institutionCode }],
//              carried: { instituteTitle, courseType, generalSetting, ... } }   (carried = what the form does not show; sent back as it was read)
//   files  = { logo, poAttachment, gstAttachment, panAttachment, registrationCertificate, cancelledCheque }

const MAX_TEXT_LENGTH = 255;                        // Swagger: InstitutionRequest texts
const PINCODE_PATTERN = /^[0-9]{6}$/;               // Blade: minLength / maxlength 6, digits only
const PHONE_PATTERN = /^[0-9]{10}$/;                // Blade: minlength / maxlength 10, digits only
const LANDLINE_PATTERN = /^[0-9]{8,10}$/;           // Blade: minlength 8, maxlength 10, digits only
const GST_LENGTH = 15;                              // Blade: minlength / maxlength 15
const PAN_LENGTH = 10;                              // Blade: minlength / maxlength 10
const LETTERS_AND_DIGITS = /^[0-9A-Za-z]+$/;        // Swagger: GST / PAN are alphanumerics
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Swagger: format "email" (the Blade: type="email")
const PAGE_SIZE = 100;                              // Swagger: EtplPageRequest size max 100
const FIRST_PAGE = 0;                               // Swagger: 0-based page
const URL_TYPE = Object.freeze({ DYNAMIC: 'DYNAMIC', CUSTOM: 'CUSTOM' });
const DYNAMIC_URL_TYPE = 'INSTITUTION';             // Swagger: DynamicUrlRequest.type

const POC_FIELDS = Object.freeze({ name: 'Name', designation: 'Designation', phone: 'Phone No', email: 'Email ID' });

const text = (value) => String(value ?? '').trim();

function validatePoc(poc, number) {
  const owner = `POC (Point Of Contact) Detail row ${number}`;
  const missing = Object.keys(POC_FIELDS).find((field) => !text(poc[field]));
  if (missing) return `${owner}: ${POC_FIELDS[missing]} is required.`;
  if (!PHONE_PATTERN.test(text(poc.phone))) return `${owner}: Phone No must have exactly 10 digits.`;
  if (!EMAIL_PATTERN.test(text(poc.email))) return `${owner}: please enter a valid Email ID.`;
  return null;
}

function validateCourse(course, number) {
  const owner = `Institution Settings row ${number}`;
  if (!text(course.boardUniversityId)) return `${owner}: Board/University is required.`;
  if (text(course.institutionCode).length > MAX_TEXT_LENGTH) return `${owner}: Institution Code can have at most ${MAX_TEXT_LENGTH} characters.`;
  return null;
}

// Blade rules (required stars, minlength / maxlength, type=email, digits) + Swagger InstitutionRequest (required fields, formats).
function validate(values, files, { isCreate }) {
  if (!text(values.name)) return 'Institution Name is required.';
  if (text(values.name).length > MAX_TEXT_LENGTH) return `Institution Name can have at most ${MAX_TEXT_LENGTH} characters.`;
  if (!PINCODE_PATTERN.test(text(values.pincode))) return 'Pincode must have exactly 6 digits.';
  if (!text(values.postOffice)) return 'Post Office is required.';
  if (!text(values.taluk)) return 'City/Taluk is required.';
  if (!text(values.district)) return 'District is required.';
  if (!text(values.address)) return 'Address is required.';
  if (text(values.address).length > MAX_TEXT_LENGTH) return `Address can have at most ${MAX_TEXT_LENGTH} characters.`;
  if (text(values.contact) && !PHONE_PATTERN.test(text(values.contact))) return 'Contact must have exactly 10 digits.';
  if (text(values.landline) && !LANDLINE_PATTERN.test(text(values.landline))) return 'Landline Number must have 8 to 10 digits.';
  if (!text(values.email)) return 'Email is required.';
  if (!EMAIL_PATTERN.test(text(values.email))) return 'Please enter a valid Email.';
  if (!values.useCustomUrl && !values.useDynamicUrl) return 'Please select at least one URL type (Dynamic URL or Custom Website URL).';
  if (values.useCustomUrl && !text(values.websiteUrl)) return 'Website URL is required.';
  const gst = text(values.gstNumber);
  if (gst && (gst.length !== GST_LENGTH || !LETTERS_AND_DIGITS.test(gst))) return `GST Number must have exactly ${GST_LENGTH} letters or digits.`;
  const pan = text(values.panNumber);
  if (pan && (pan.length !== PAN_LENGTH || !LETTERS_AND_DIGITS.test(pan))) return `PAN Number must have exactly ${PAN_LENGTH} letters or digits.`;
  if (!text(values.streamWise)) return 'Stream wise Standard Display is required.';
  const pocs = values.pocs || [];
  for (let index = 0; index < pocs.length; index += 1) {
    const message = validatePoc(pocs[index], index + 1);
    if (message) return message;
  }
  const courses = values.courses || [];
  for (let index = 0; index < courses.length; index += 1) {
    const message = validateCourse(courses[index], index + 1);
    if (message) return message;
  }
  if (!(values.modules || []).length) return 'Modules to Enable is required.';
  if (isCreate && !(files && files.logo)) return 'Institution Logo is required.';     // Blade: the new institution form requires the logo
  return null;
}

// The Blade keeps only the host of the website (no http(s):// and no path).
const toWebsiteHost = (url) => text(url).replace(/^https?:\/\//, '').split('/')[0];

// Swagger: CourseInput. boardUniversityId is the only required field; a row with an id is edited, one without is added.
const toCoursePayload = (course) => ({
  ...(text(course.id) ? { id: text(course.id) } : {}),
  boardUniversityId: text(course.boardUniversityId),
  ...(text(course.institutionTypeId) ? { institutionTypeId: text(course.institutionTypeId) } : {}),
  ...(text(course.courseId) ? { courseId: text(course.courseId) } : {}),
  ...(text(course.streamId) ? { streamId: text(course.streamId) } : {}),
  ...((course.combinationIds || []).length ? { combinationIds: course.combinationIds } : {}),
  institutionCode: text(course.institutionCode),
});

// Swagger: InstitutionRequest. Optional texts are sent as '' (an empty text clears them on edit); a contact / course with an id is edited, one without is added.
function toPayload(values) {
  const carried = values.carried || {};
  const urlTypes = [];
  if (values.useDynamicUrl) urlTypes.push(URL_TYPE.DYNAMIC);
  if (values.useCustomUrl) urlTypes.push(URL_TYPE.CUSTOM);
  return {
    organizationId: text(values.organizationId),
    name: text(values.name),
    ...(text(carried.instituteTitle) ? { instituteTitle: text(carried.instituteTitle) } : {}),
    ...(text(carried.courseType) ? { courseType: text(carried.courseType) } : {}),
    streamwiseMappingRequired: values.streamWise === 'YES',
    ...(text(carried.generalSetting) ? { generalSetting: text(carried.generalSetting) } : {}),
    address: text(values.address),
    pincode: text(values.pincode),
    postOffice: text(values.postOffice),
    country: text(values.country),
    state: text(values.state),
    district: text(values.district),
    taluk: text(values.taluk),
    city: text(values.city),
    email: text(values.email),
    mobileNumber: text(values.contact),
    landlineNumber: text(values.landline),
    websiteUrl: values.useCustomUrl ? toWebsiteHost(values.websiteUrl) : '',
    senderId: text(values.senderId),
    entityId: text(values.entityId),
    modules: values.modules || [],
    pocs: (values.pocs || []).map((poc) => ({
      ...(text(poc.id) ? { id: text(poc.id) } : {}),
      name: text(poc.name),
      designation: text(poc.designation),
      phone: text(poc.phone),
      email: text(poc.email),
    })),
    ...Object.fromEntries(['areaPartnerName', 'areaPartnerEmail', 'areaPartnerPhone', 'zonalPartnerName', 'zonalPartnerEmail', 'zonalPartnerPhone'].filter((key) => text(carried[key])).map((key) => [key, text(carried[key])])),
    ...((values.courses || []).length ? { courses: values.courses.map(toCoursePayload) } : {}),
    gstNumber: text(values.gstNumber).toUpperCase(),         // the Blade shows both in capitals
    panNumber: text(values.panNumber).toUpperCase(),
    ...(text(values.businessAssociateId) ? { businessAssociateId: text(values.businessAssociateId) } : {}),
    institutionCategory: text(values.category),
    appVersion: text(values.appVersion),
    appUrl: text(values.appUrl),
    appForceUpdate: values.appForceUpdate !== 'false',
    iosVersion: text(values.iosVersion),
    iosUrl: text(values.iosUrl),
    iosForceUpdate: values.iosForceUpdate !== 'false',
    urlTypes,
    ...(values.useDynamicUrl && text(values.dynamicUrl) ? { dynamicUrl: text(values.dynamicUrl) } : {}),
  };
}

function checked(values, files, options) {
  const message = validate(values, files, options);
  if (message) throw new ApiError({ message, code: 'VALIDATION' });
  return toPayload(values);
}

const dynamicUrlBody = (prefix, excludeId) => ({ prefix, type: DYNAMIC_URL_TYPE, ...(excludeId ? { excludeId } : {}) });

export const institutionService = {
  // Every institution row of an organization (all pages): [{ id, name, ... }]
  async listOfOrganization(organizationId) {
    const rows = [];
    let page = FIRST_PAGE;
    let totalPages = 1;
    while (page < totalPages) {
      const result = await instituteApi.list({ organizationId, page, size: PAGE_SIZE });   // eslint-disable-line no-await-in-loop
      rows.push(...((result && result.content) || []));
      totalPages = (result && result.totalPages) || 0;
      page += 1;
    }
    return rows;
  },
  get: (id) => instituteApi.get(id),                                                          // InstitutionDetail
  // [{ id, moduleLabel, displayName }]: the top-level modules switched on for these institutions (any central admin; empty without ids)
  modules: (institutionIds) => (institutionIds.length ? moduleApi.institutionModules(institutionIds) : Promise.resolve([])),
  businessAssociates: (institutionId) => organizationLookupApi.businessAssociates(institutionId),   // [{ employeeId, employeeName }] (the institute's current one)
  organizationAddress: (organizationId) => organizationApi.address(organizationId),           // { address, pincode, postOffice, city, taluk, district, state, country }
  create: (values, files) => instituteApi.create(checked(values, files, { isCreate: true }), files),            // { data: new id, message }; 409 DUPLICATE
  update: (id, values, files) => instituteApi.update(id, checked(values, files, { isCreate: false }), files),   // { data, message }; a file not sent keeps the saved one
  removePoc: (id) => organizationLookupApi.removePoc(id),                                     // { message }
  removeCourse: (id) => organizationLookupApi.removeCourse(id),                               // { message }; 404 NOT_FOUND
  // Institution Settings course lookups, all [{ id, label }]
  boards: () => organizationLookupApi.boards(),
  institutionTypes: (params) => organizationLookupApi.institutionTypes(params),               // { boardId }
  courses: (params) => organizationLookupApi.courses(params),                                 // { boardId, institutionTypeId }
  streams: (params) => organizationLookupApi.streams(params),                                 // { boardId, institutionTypeId, courseId }
  combinations: (params) => organizationLookupApi.combinations(params),                       // { boardId, institutionTypeId, courseId, streamId }
  checkDynamicUrl: (prefix, excludeId) => organizationLookupApi.checkDynamicUrl(dynamicUrlBody(prefix, excludeId)),       // { data: { available, hostname, message, suggestions } }
  registerDynamicUrl: (prefix, excludeId) => organizationLookupApi.generateDynamicUrl(dynamicUrlBody(prefix, excludeId)), // { data: { hostname, cfHostnameId, message } }
};
