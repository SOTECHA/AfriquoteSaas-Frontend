import { useState, useEffect, useCallback } from 'react';

// Generic data-fetching hook: returns { data, loading, error, reload }.
export function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const run = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fetcher();
      setState({ data, loading: false, error: null });
    } catch (err) {
      setState({ data: null, loading: false, error: err.message || 'Failed to load' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await fetcher();
        if (active) setState({ data, loading: false, error: null });
      } catch (err) {
        if (active) setState({ data: null, loading: false, error: err.message || 'Failed to load' });
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload: run };
}
