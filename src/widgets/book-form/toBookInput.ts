import type { BookInput, WantedBook } from '@/entities/book/types';
import {
  isNonPhysical,
  placeOf,
  type DraftExtras,
  type DraftFields,
} from './draft';
import { isTranslation } from './draftLanguage';
import { sources } from '@/entities/book/acquired';
import type { DraftLists } from './entries';

// The draft as the API wants it: text turned into numbers and lists, blanks
// left out, and only what's on show (a translator only for a translation).
// A book not on the shelves loses its binding, place, loan and condition
// on the server.

const whole = (value: string) => {
  const n = Number(value.trim());
  return value.trim() && Number.isInteger(n) ? n : undefined;
};

const optional = (value: string) => value.trim() || undefined;

const number = (value: string) => {
  const n = Number(value.trim().replace(',', '.'));
  return value.trim() && Number.isFinite(n) ? n : undefined;
};

// "Ann Smith, Bo Lee" → ['Ann Smith', 'Bo Lee']
const names = (value: string) =>
  value
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);

export function toBookInput(
  fields: DraftFields,
  extras: DraftExtras,
  // Tidied already (tidyLists), as the form shows them once saving
  { quotes, notes, links, reads }: DraftLists,
): BookInput {
  const place = placeOf(fields);
  return {
    title: fields.title.trim(),
    subtitle: optional(fields.subtitle),
    authors: names(fields.authors),
    isbn: optional(fields.isbn),
    publisher: optional(fields.publisher),
    firstPublishedYear: whole(fields.firstPublishedYear),
    publishedYear: whole(fields.publishedYear),
    pages: whole(fields.pages),
    format: fields.format || undefined,
    language: optional(fields.language),
    originalLanguage: optional(fields.originalLanguage),
    // Kept only while the languages differ, which is when they're shown
    ...(isTranslation(fields) && {
      originalTitle: optional(fields.originalTitle),
      translators: names(fields.translators),
    }),
    series: fields['series.name'].trim()
      ? {
          name: fields['series.name'].trim(),
          number: number(fields['series.number']),
        }
      : undefined,
    description: optional(fields.description),
    averageRating: number(fields.averageRating),
    ...extras,
    copy: {
      nonPhysical:
        (isNonPhysical(fields) && fields['copy.nonPhysical']) || undefined,
      place: place.home
        ? {
            home: place.home,
            room: optional(place.room),
            unit: optional(place.unit),
            shelf: optional(place.shelf),
          }
        : undefined,
      reading: fields['copy.reading'] || undefined,
      started: optional(fields['copy.started']),
      finished: optional(fields['copy.finished']),
      // The earliest first, however they were put in; those with no day
      // known before any
      reads: reads
        .map((read) => ({
          started: optional(read.started),
          finished: optional(read.finished),
          ...(read.dnf && { dnf: true }),
        }))
        .toSorted((a, b) =>
          (a.finished ?? a.started ?? '').localeCompare(
            b.finished ?? b.started ?? '',
          ),
        ),
      rating: number(fields['copy.rating']) || undefined,
      acquired: {
        how:
          fields['copy.acquired.how'] === 'other'
            ? optional(fields['copy.acquired.other'])
            : optional(fields['copy.acquired.how']),
        // Only for a way it's shown with, e.g. not for a book found
        from:
          fields['copy.acquired.how'] in sources
            ? optional(fields['copy.acquired.from'])
            : undefined,
        date: optional(fields['copy.acquired.date']),
      },
      status: fields['copy.status'] || 'shelf',
      person: optional(fields['copy.person']),
      since: optional(fields['copy.since']),
      due: optional(fields['copy.due']),
      condition: fields['copy.condition'] || undefined,
      review: optional(fields['copy.review']),
      notes: notes.map((note) => note.text.trim()),
      quotes: quotes.map((quote) => quote.text.trim()),
      links: links.map((link) => ({
        label: optional(link.label),
        url: link.url.trim(),
      })),
    },
  };
}

// A book to keep in a list without a copy (typed in by hand): only what's
// said of the book itself
export function wantedOf(input: BookInput): WantedBook {
  const book: Partial<BookInput> = { ...input };
  for (const key of [
    'copy',
    'lists',
    'openLibrary',
    'anotherCopy',
    'typed',
  ] as const)
    delete book[key];
  return book as WantedBook;
}
