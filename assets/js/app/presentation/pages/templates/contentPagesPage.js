import { contentPageService } from '../../../business/templates/contentPageService.js';
import { createElement, h } from '../../components/dom.js';
import { enableTooltip } from '../../components/formPlugins.js';
import { popup } from '../../components/popup.js';
import { reportError } from '../../components/reportError.js';
import { initTemplateList } from './templateListPage.js';

const ACTIVE_STATUS = 'ACTIVE';
const TOGGLE_ACTIONS = ['toggle-status', 'edit'];           // TODO(UNVERIFIED): the row action that allows the status switch (the Blade ties it to "create")

// The Blade shows the status as a green or red badge in a cell without classes.
const statusBadge = ({ status }) => createElement('span', `badge badge-pill ${status === ACTIVE_STATUS ? 'badge-soft-success' : 'badge-soft-danger'} rounded-pill fs-12`, status);

// Active / Inactive switch of the Action cell (same markup as the Blade)
function statusSwitch(item) {
  const isActive = item.status === ACTIVE_STATUS;
  const link = h('a', 'form-check form-switch ms-1', { 'data-bs-toggle': 'tooltip', 'data-bs-placement': 'top', title: 'Active/Inactive' },
    h('input', `form-check-input change_page_status${isActive ? ' checked' : ''}`, { type: 'checkbox', id: 'tableSwitchCheckDefault', 'data-id': item.id, checked: isActive }),
    h('label', 'form-check-label', { for: 'tableSwitchCheckDefault' }));
  enableTooltip(link);
  return link;
}

const canToggle = ({ actions }) => !Array.isArray(actions) || TOGGLE_ACTIONS.some((action) => actions.includes(action));

// The API sorts content pages only by pageName, status, pageOrder and createdAt (its 400 message lists them), so Institute has no sortKey.
const list = initTemplateList({
  service: contentPageService,
  mountId: 'contentPageTable',
  noun: 'Content page', columnWidths: [5, 38, 35, 10, 12],
  viewPage: 'pages/templates/edit-content-page.html',
  columns: [
    { label: 'Institute', wrap: true, text: (item) => item.instituteName },
    { label: 'Page Name', sortKey: 'pageName', wrap: true, text: (item) => item.pageName },
    { label: 'Status', sortKey: 'status', cellClass: '', node: statusBadge },
  ],
  actionNodes: (item) => (canToggle(item) ? [statusSwitch(item)] : []),
});

// Change the status: confirm, POST toggle-status, success popup, reload (Cancel reloads too, so the switch goes back)
document.getElementById('contentPageTable').addEventListener('click', async (event) => {
  const toggle = event.target.closest('.change_page_status');
  if (!toggle) return;
  event.preventDefault();
  if (!(await popup.confirmStatusChange())) { list.reload(); return; }
  try {
    const result = await contentPageService.toggleStatus(toggle.dataset.id);
    list.reload();
    await popup.success((result && result.message) || 'Status changed successfully.');
  } catch (error) {
    reportError(error);
    list.reload();
  }
});
