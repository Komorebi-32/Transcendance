import { z } from 'zod';
import { PageQuerySchema, SortOrderSchema, paginatedSchema } from '../common';
import { ContentTypeSchema } from '../enums';
import { ContentSchema } from './contents';

/**
 * The search of contents: the words, the filters, the sort and the page.
 * Owner: Samira (D). The search page and GET /api/search/contents read it
 * with the same schema, so the query is checked in both places.
 */

/** The longest text in the search bar or in the tag filter. */
export const SEARCH_TEXT_MAX_LENGTH = 100;

/** What a content search can sort by (FIND-4). The title is the name of a content. */
export const ContentSortSchema = z.enum(['title', 'createdAt', 'year', 'rating']);
export type ContentSort = z.infer<typeof ContentSortSchema>;

/**
 * A text of the search form. The spaces around it are removed, and an empty
 * text (`?q=`) means "nothing typed": it becomes undefined instead of an error.
 */
const searchText = () =>
  z
    .string()
    .trim()
    .max(SEARCH_TEXT_MAX_LENGTH)
    .optional()
    .transform((text) => text || undefined);

/**
 * The query of `GET /api/search/contents`, read from the URL of the search page,
 * e.g. `?q=prince&type=book&sort=year&order=desc&page=2`. Every field can be left
 * out. The filters are FIND-3, the sort FIND-4 and the pages FIND-5.
 */
export const ContentSearchQuerySchema = z.object({
  q: searchText(),
  /** An empty choice (`?type=`) means every category. */
  type: z.preprocess((value) => (value === '' ? undefined : value), ContentTypeSchema.optional()),
  /** Tags are stored in lower case (content_tags). */
  tag: searchText().transform((tag) => tag?.toLowerCase()),
  sort: ContentSortSchema.default('title'),
  order: SortOrderSchema.default('asc'),
  ...PageQuerySchema.shape,
});
export type ContentSearchQuery = z.infer<typeof ContentSearchQuerySchema>;

/** One page of results of a content search (FIND-5): `{ items, page, pageSize, total }`. */
export const ContentSearchPageSchema = paginatedSchema(ContentSchema);
export type ContentSearchPage = z.infer<typeof ContentSearchPageSchema>;
