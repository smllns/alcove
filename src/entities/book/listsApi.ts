import { requestField } from '@/shared/api/http';
import type {
  FeaturedBooks,
  FeaturedHolding,
  FeaturedList,
  ReadersList,
  ReadersListPage,
} from './types';

// The lists every reader sees, and one of them with its books
export const fetchFeaturedLists = () =>
  requestField<FeaturedList[]>('/lookup/featured', 'lists');
export const fetchFeaturedList = (id: string) =>
  requestField<FeaturedBooks>(`/lookup/featured/${id}`, 'list');

// Lists readers have made on Open Library, by name; and a page of one's
// books (from 0)
export const searchReadersLists = (query: string) =>
  requestField<ReadersList[]>(
    `/lookup/lists?q=${encodeURIComponent(query)}`,
    'lists',
  );
// Whether one of them can be shown here: how many books it holds, or 0
export const checkReadersList = (owner: string, id: string) =>
  requestField<number>(`/lookup/lists/${owner}/${id}/check`, 'books');
export const fetchReadersList = (owner: string, id: string, page: number) =>
  requestField<ReadersListPage>(
    `/lookup/lists/${owner}/${id}?page=${page}`,
    'list',
  );

// The lists every reader sees that a work is in
export const fetchWorkFeatured = (workKey: string) =>
  requestField<FeaturedHolding[]>(`/lookup/works/${workKey}/featured`, 'lists');

// How the catalogue's readers rate `works`, out of five (none known, null)
export const fetchAverages = (works: string[]) =>
  requestField<Record<string, number | null>>(
    `/lookup/averages?works=${works.join(',')}`,
    'averages',
  );
