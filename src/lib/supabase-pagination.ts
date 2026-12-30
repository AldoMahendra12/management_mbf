export interface PaginatedResult<T> {
  data: T[];
  error: any;
  pagesFetched: number;
  skippedDuplicates: number;
}

const DEFAULT_PAGE_SIZE = 1000;
const MAX_PAGES = 200;

export function dedupeById<T extends { id?: string | number | null }>(rows: T[]): {
  unique: T[];
  skippedDuplicates: number;
} {
  const seen = new Set<string>();
  const unique: T[] = [];
  let skippedDuplicates = 0;

  for (const row of rows) {
    if (row && row.id !== null && row.id !== undefined && String(row.id) !== '') {
      const key = String(row.id);
      if (seen.has(key)) {
        skippedDuplicates += 1;
        continue;
      }
      seen.add(key);
    }
    unique.push(row);
  }

  return { unique, skippedDuplicates };
}

/**
 * Fetches all rows from a paginated query (such as Supabase PostgREST, which
 * caps responses at 1,000 rows by default) using `.range(from, to)`.
 * Deduplicates by `id` so concurrent inserts during paging cannot double-count rows.
 */
export async function fetchAllPaginatedRows<T extends { id?: string | number | null }>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>,
  pageSize: number = DEFAULT_PAGE_SIZE
): Promise<PaginatedResult<T>> {
  const allRows: T[] = [];
  let from = 0;
  let pagesFetched = 0;

  while (pagesFetched < MAX_PAGES) {
    const to = from + pageSize - 1;
    const { data, error } = await fetchPage(from, to);

    if (error) {
      return { data: [], error, pagesFetched: pagesFetched + 1, skippedDuplicates: 0 };
    }

    const page = data || [];
    pagesFetched += 1;
    allRows.push(...page);

    if (page.length < pageSize) {
      break;
    }

    from += pageSize;
  }

  const { unique, skippedDuplicates } = dedupeById(allRows);
  return {
    data: unique,
    error: null,
    pagesFetched,
    skippedDuplicates,
  };
}
