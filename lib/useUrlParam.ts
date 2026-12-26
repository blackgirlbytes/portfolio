import { useEffect, useState } from "react";

export function useUrlParam(key: string, fallback = "") {
  const [value, setValue] = useState(fallback);
  useEffect(() => {
    setValue(new URLSearchParams(location.search).get(key) ?? fallback);
  }, [key, fallback]);

  function update(next: string) {
    setValue(next);
    const url = new URL(location.href);
    if (next === fallback) url.searchParams.delete(key);
    else url.searchParams.set(key, next);
    history.replaceState(history.state, "", url);
  }
  return [value, update] as const;
}
