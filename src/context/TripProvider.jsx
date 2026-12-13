import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { initialState, tripReducer } from './tripReducer';
import { loadTrip, saveTrip } from '../services/storage';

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
    if (ready) saveTrip(state.present);
  }, [ready, state.present]);

  return <TripContext.Provider value={{ ...state, dispatch, ready }}>{children}</TripContext.Provider>;
}
