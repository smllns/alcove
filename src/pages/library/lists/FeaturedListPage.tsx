import { useParams } from 'react-router';
import { useFeaturedList } from '@/entities/book/catalogueListQueries';
import { paths } from '@/shared/config/paths';
import { WorksListPage } from './WorksListPage';

// One of the lists every reader sees, opened, to look through and hand on
export function FeaturedListPage() {
  const { id = '' } = useParams();
  const list = useFeaturedList(id);
  return (
    <WorksListPage
      lightKey={id}
      eyebrow='From Open Library'
      name={list.data?.name ?? ''}
      description={list.data?.description}
      works={list.data?.works ?? []}
      error={list.error}
      loading={!list.data}
      sharedAt={paths.featuredList(id)}
    />
  );
}
