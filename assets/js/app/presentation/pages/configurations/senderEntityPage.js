import { senderEntityService } from '../../../business/configurations/senderEntityService.js';
import { initMasterPage } from '../../components/masterPage.js';

const fields = [
  { name: 'senderId', inputName: 'sender_id[]', editInputName: 'sender_id', label: 'Sender ID' },
  { name: 'entityId', inputName: 'entity_id[]', editInputName: 'entity_id', label: 'Entity ID' },
];

// The Blade hides the delete button here (commented out) and its list cells do not wrap text; the API has DELETE, so we show the button.
initMasterPage({
  service: senderEntityService,
  noun: 'Sender & Entity Id', columnWidths: [5, 42, 43, 10],
  deletable: true,
  fields,
  keepRowIds: true,
  idInputName: 'message_sender_entity_id',
  columns: [
    { label: 'Sender ID', sortKey: 'senderId', plain: true, text: (item) => item.senderId },        // TODO(UNVERIFIED): sortable field names
    { label: 'Entity ID', sortKey: 'entityId', plain: true, text: (item) => item.entityId },
  ],
});
