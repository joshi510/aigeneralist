import { useMemo } from 'react';

export function usePagination(items = [], currentPage = 1, perPage = 9) {
  return useMemo(() => {
    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const startIndex = (safePage - 1) * perPage;
    const paginatedItems = items.slice(startIndex, startIndex + perPage);

    return {
      paginatedItems,
      totalItems,
      totalPages,
      currentPage: safePage,
    };
  }, [items, currentPage, perPage]);
}
