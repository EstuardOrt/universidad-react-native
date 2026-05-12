import { useEffect, useMemo, useState } from "react";

export const useSearch = <T>(
  data: T[],
  filterFn: (item: T, query: string, filters: any) => boolean,
  debounceMs: number = 300,
) => {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => {
      clearTimeout(handler);
    };
  }, [query, debounceMs]);

  const filteredData = useMemo(() => {
    return data.filter((item) => filterFn(item, debouncedQuery, filters));
  }, [data, debouncedQuery, filters, filterFn]);

  const updateFilter = (key: string, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setQuery("");
    setFilters({});
  };

  return {
    query,
    setQuery,
    filters,
    setFilters,
    updateFilter,
    resetFilters,
    filteredData,
  };
};
