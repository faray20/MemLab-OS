import { useCallback, useEffect, useRef, useState } from 'react';

// Loads data when the component mounts (and when deps change).
// Returns { data, error, loading, reload, setData }.
export function useApi(loader, deps = []) {
    const [state, setState] = useState({ data: null, error: null, loading: true });
    const loaderRef = useRef(loader);
    loaderRef.current = loader;

    const load = useCallback(() => {
        let active = true;
        setState((s) => ({ ...s, loading: true, error: null }));
        loaderRef.current()
            .then((data) => active && setState({ data, error: null, loading: false }))
            .catch((error) => active && setState({ data: null, error, loading: false }));
        return () => { active = false; };
    }, []);

    // deps decide when to load again (for example a new filter or page).
    useEffect(load, deps);

    const setData = useCallback((update) => {
        setState((s) => ({ ...s, data: typeof update === 'function' ? update(s.data) : update }));
    }, []);

    return { ...state, reload: load, setData };
}

// For actions started by the user (submit, delete). Returns { run, loading, error, reset }.
export function useAction(action) {
    const [state, setState] = useState({ loading: false, error: null });
    const actionRef = useRef(action);
    actionRef.current = action;

    const run = useCallback(async (...args) => {
        setState({ loading: true, error: null });
        try {
            const result = await actionRef.current(...args);
            setState({ loading: false, error: null });
            return result;
        } catch (error) {
            setState({ loading: false, error });
            return undefined;
        }
    }, []);

    const reset = useCallback(() => setState({ loading: false, error: null }), []);

    return { ...state, run, reset };
}
