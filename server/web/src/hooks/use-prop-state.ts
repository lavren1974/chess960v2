"use client";

import { useCallback, useState, type Dispatch, type SetStateAction } from "react";

// Keep local edits/realtime updates until a new server value arrives. Adjust
// during render so children never commit the previous page's data first.
export function usePropState<T>(initial: T, resetKey: unknown = initial): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState(() => ({ initial, resetKey, value: initial }));
  if (!Object.is(state.initial, initial) || !Object.is(state.resetKey, resetKey)) {
    setState({ initial, resetKey, value: initial });
  }

  const setValue = useCallback((action: SetStateAction<T>) => {
    setState((current) => ({
      ...current,
      value: typeof action === "function"
        ? (action as (previous: T) => T)(current.value)
        : action,
    }));
  }, []);

  return [state.value, setValue];
}
