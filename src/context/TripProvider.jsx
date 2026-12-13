import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import Toast from '../components/Toast';
import { sendChange } from '../services/api';
import { setFault } from '../mocks/handlers';
import { initialState, tripReducer } from './tripReducer';
import { loadTrip, saveTrip } from '../services/storage';

const ConflictModal = lazy(() => import('../components/ConflictModal'));
const TripContext = createContext(null);
export const useTrip = () => useContext(TripContext);

export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      const data = loadTrip();
      if (data) dispatch({ type: 'HYDRATE', data });
      setReady(true);
    }, 300);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (ready) saveTrip({ ...state.present, outbox: state.outbox });
  }, [ready, state.present, state.outbox]);

  const [conflict, setConflict] = useState(null);
  const [message, setMessage] = useState('');
  const [tick, setTick] = useState(0);
  const busy = useRef(false);
  const op = state.outbox[0];
  const clearMessage = useCallback(() => setMessage(''), []);

  useEffect(() => {
    const retry = () => {
      setConflict((c) => (c?.hidden ? null : c));
      setTick((n) => n + 1);
    };
    window.addEventListener('online', retry);
    const id = setInterval(retry, 30000);
    return () => {
      window.removeEventListener('online', retry);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!ready || !op || conflict || busy.current || !navigator.onLine) return;
    busy.current = true;
    sendChange(op)
      .then(({ status, body }) => {
        busy.current = false;
        if (status === 200) dispatch({ type: 'SYNCED', opId: op.opId });
        else if (status === 409) setConflict({ op, conflicts: body.conflicts });
        else {
          dispatch({ type: 'ROLLBACK', opId: op.opId });
          setMessage('Saving failed, so your change was undone.');
        }
      })
      .catch(() => {
        busy.current = false;
      });
  }, [ready, op, conflict, tick]);

  const resolve = (type) => {
    dispatch({ type, opId: conflict.op.opId, conflicts: conflict.conflicts });
    setConflict(null);
  };

  return (
    <TripContext.Provider value={{ ...state, dispatch, ready }}>
      {children}
      <label className="block p-4 text-sm">
        Simulate server{' '}
        <select defaultValue="none" onChange={(e) => setFault(e.target.value)}>
          <option value="none">Working</option>
          <option value="500">Error 500</option>
          <option value="409">Conflict 409 (once)</option>
        </select>{' '}
        {state.outbox.length} changes waiting to sync
      </label>
      <Toast message={message} onDone={clearMessage} />
      {conflict && !conflict.hidden && (
        <Suspense fallback={<p role="status">Loading conflict details…</p>}>
          <ConflictModal
            changes={conflict.op.changes}
            conflicts={conflict.conflicts}
            onKeep={() => resolve('KEEP_MINE')}
            onServer={() => resolve('USE_SERVER')}
            onClose={() => setConflict({ ...conflict, hidden: true })}
          />
        </Suspense>
      )}
    </TripContext.Provider>
  );
}
