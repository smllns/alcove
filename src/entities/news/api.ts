import { request, requestField } from '@/shared/api/http';
import type { News, NewsInput } from './types';

export const fetchNews = () => requestField<News[]>('/news', 'news');

export const publishNews = (input: NewsInput) =>
  requestField<News>('/news', 'news', { method: 'POST', body: input });

export const rewriteNews = (id: string, input: NewsInput) =>
  requestField<News>(`/news/${id}`, 'news', { method: 'PUT', body: input });

export const unpublishNews = (id: string) =>
  request<void>(`/news/${id}`, { method: 'DELETE' });
