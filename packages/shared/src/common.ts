import { z } from "zod";

/**
 * Types every group uses: ids, dates, pagination, sorting.
 * Owner: A (platform). Conventions: documentation/decisions/0003-ids-and-timestamps.md
 */

/** Every primary key is a UUID. In TypeScript it is a plain string, checked at the API boundary. */
export const UuidSchema = z.uuid();
export type Uuid = z.infer<typeof UuidSchema>;

/** Dates travel as ISO 8601 strings in UTC, e.g. `2026-12-03T12:00:00.000Z`. Never `Date` objects. */
export const IsoDateTimeSchema = z.iso.datetime();
export type IsoDateTime = z.infer<typeof IsoDateTimeSchema>;

/** Sort direction for any list endpoint. */
export const SortOrderSchema = z.enum(["asc", "desc"]);
export type SortOrder = z.infer<typeof SortOrderSchema>;

/**
 * Pagination query: `?page=2&pageSize=20`. Query strings are always text,
 * so `z.coerce` turns "2" into 2 before checking it. Missing values get the defaults.
 */
export const PageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type PageQuery = z.infer<typeof PageQuerySchema>;

/** One page of results, whatever the items are. */
export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  /** Number of items across all pages; the web app computes the page count from it. */
  total: number;
}

/** Builds the schema of one page of `item`, e.g. `paginatedSchema(ContentSchema)`. */
export const paginatedSchema = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    page: z.int().min(1),
    pageSize: z.int().min(1),
    total: z.int().min(0),
  });
