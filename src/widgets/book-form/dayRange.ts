import type { DraftForm } from './draft';
import type { DraftFields } from './draft';

type DayField = keyof DraftFields & `copy.${string}`;

// Whether a span's last day comes before its first, both given
export const endsBefore = (first: string, last: string) =>
  Boolean(first && last && last < first);

// The field for the first day of a span (a start, a loan), which clears the
// last day when it's moved past it, so the span never ends before it began
export function startOfSpan(form: DraftForm, start: DayField, end: DayField) {
  const field = form.choice(start);
  return {
    ...field,
    onChange: (day: string) => {
      field.onChange(day);
      if (endsBefore(day, form.values[end])) form.setValue(end, '');
    },
  };
}
