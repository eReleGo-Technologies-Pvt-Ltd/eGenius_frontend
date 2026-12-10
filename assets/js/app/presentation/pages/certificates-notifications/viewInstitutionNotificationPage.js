import { institutionNotificationService } from '../../../business/certificates-notifications/institutionNotificationService.js';
import { pageUrl } from '../../../core/config.js';
import { createElement, h } from '../../components/dom.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';

const notificationId = new URLSearchParams(window.location.search).get('id');       // the Blade route is /etpl/institution-notification/{id}
const LIST_PAGE = pageUrl('pages/certificates-notifications/institution-notification.html');
const { elements } = document.getElementById('institutionNotificationForm');
const attachmentsSection = document.getElementById('attachmentsSection');
const attachmentsRow = document.getElementById('attachmentsRow');
const countsSection = document.getElementById('countsSection');

// The Blade shows the description as plain text: the tags are removed
const stripTags = (html) => new DOMParser().parseFromString(html, 'text/html').body.textContent;

// Field name -> text of the view model
const TEXT_FIELDS = {
  notification_title: 'title',
  institution_names: 'institutionNames',
  module_names: 'moduleNames',
  roles: 'roleNames',
  access_for_read_recipient: 'accessForReadRecipient',
  access_for_like: 'accessForLike',
  access_for_unlike: 'accessForUnlike',
  access_for_comments: 'accessForComments',
  commentUsers: 'commentRoleNames',
};

// One card per attachment: the picture and a download button (the Blade opens the file in a new tab)
function buildAttachmentCard(attachmentUrl) {
  return h('div', 'col-lg-2 col-md-4 col-sm-6 mb-4', {},
    h('div', 'card', {},
      h('div', 'image-container', {}, h('img', 'card-img-top', { src: attachmentUrl, alt: 'Image' })),
      h('div', 'card-footer text-center p-2 pb-3 pt-3', {},
        h('a', 'btn btn-outline-success image-btn me-2', { href: attachmentUrl, target: '_blank', rel: 'noopener noreferrer' }, createElement('i', 'fas fa-download')))));
}

function showNotification(notification) {
  Object.entries(TEXT_FIELDS).forEach(([fieldName, key]) => { elements[fieldName].value = notification[key]; });
  elements.notification_description.value = stripTags(notification.description);
  attachmentsRow.replaceChildren(...notification.attachments.map(buildAttachmentCard));
  attachmentsSection.hidden = notification.attachments.length === 0;
  countsSection.hidden = !notification.hasReadRecipient;                        // the counts are only shown when the read recipient is YES
  countsSection.querySelectorAll('[data-count]').forEach((element) => { element.textContent = String(notification.counts[element.dataset.count] ?? 0); });
}

async function start() {
  if (!notificationId) { await popup.error('Notification not found.'); window.location.replace(LIST_PAGE); return; }
  try {
    showNotification(await institutionNotificationService.get(notificationId));
  } catch (error) {
    reportError(error);
  }
}

start();
