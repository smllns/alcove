import { ProgressBar } from '@/shared/ui/ProgressBar';
import { pageLine } from '../reading';

// How far into a book the reader's got, as a short line filling with gold
// under it on a shelf or a page: nothing without both the page and the
// pages to measure it by
export function PagesBar({
  page,
  pages,
  className,
}: {
  page?: number;
  pages?: number;
  className?: string;
}) {
  if (!page || !pages) return null;
  return (
    <ProgressBar
      value={page}
      max={pages}
      label={pageLine(page, pages)}
      className={className}
    />
  );
}
