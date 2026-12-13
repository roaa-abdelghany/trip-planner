import { Modal } from './ConfirmDialog';

const FIELDS = {
  title: 'Title',
  notes: 'Notes',
  duration: 'Duration',
  cost: 'Cost',
  tags: 'Tags',
  activityIds: 'Cards in day',
};
const show = (key, v) => (key === 'activityIds' ? `${v?.length ?? 0} cards` : String(v ?? ''));

export default function ConflictModal({ changes, conflicts, onKeep, onServer, onClose }) {
  return (
    <Modal label="Sync conflict" onClose={onClose}>
      <h2 className="font-bold">The server has a different version</h2>
      {conflicts.map(({ id, server }) => {
        const mine = changes.find((c) => c.id === id)?.after;
        const keys = Object.keys(FIELDS).filter(
          (k) => JSON.stringify(mine?.[k]) !== JSON.stringify(server[k]),
        );
        return (
          <table key={id} className="my-3 w-full text-left text-sm">
            <thead>
              <tr>
                <th>Field</th>
                <th>Mine</th>
                <th>Server</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k} className="bg-amber-100 dark:bg-amber-900">
                  <th>{FIELDS[k]}</th>
                  <td>{mine ? show(k, mine[k]) : 'Deleted'}</td>
                  <td>{show(k, server[k])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onKeep}>
          Keep My Version
        </button>
        <button type="button" onClick={onServer}>
          Use Server Version
        </button>
      </div>
    </Modal>
  );
}
