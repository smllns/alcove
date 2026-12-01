import { useParams } from 'react-router';
import { catalogueBook } from '@/entities/book/catalogueBook';
import { listedWork } from '@/entities/list/listedWork';
import { useChangeTyped, useLists } from '@/entities/list/queries';
import { paths } from '@/shared/config/paths';
import { useGoBack } from '@/shared/lib/useGoBack';
import { FormError } from '@/shared/ui/FormError';
import { Loading } from '@/shared/ui/Loading';
import { PageTitle } from '@/shared/ui/PageHeading';
import { BookForm, draftFromBook } from '@/widgets/book-form';
import { BookFrame } from './BookFrame';
import { EditHeading } from './EditHeading';
import { usePageTitle } from '@/shared/lib/usePageTitle';

// Changing a book typed into the lists by hand, in the form it was typed
// in with, the book alone; saving or not, back to its page
export function EditWorkPage() {
  const { workKey = '' } = useParams();
  const lists = useLists();
  const change = useChangeTyped();
  const path = paths.work(workKey);
  const back = useGoBack(path);
  const work = listedWork(lists.data?.lists, workKey, (each) =>
    Boolean(each.details),
  );
  usePageTitle(work && `Changing ${work.title}`);
  return (
    <BookFrame back={path}>
      {work ? (
        <EditHeading title={work.title}>
          <BookForm
            key={workKey}
            {...draftFromBook(catalogueBook(work))}
            editions={[]}
            wanted={{
              save: (book) => change.mutateAsync({ key: workKey, book }),
              label: 'Save changes',
            }}
            onSaved={() => void back()}
            onBack={() => void back()}
          />
        </EditHeading>
      ) : lists.isError ? (
        <FormError message={lists.error.message} />
      ) : lists.data ? (
        <PageTitle className='animate-rise'>
          This book isn’t in your lists any more.
        </PageTitle>
      ) : (
        <Loading />
      )}
    </BookFrame>
  );
}
