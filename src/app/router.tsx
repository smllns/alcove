import { createBrowserRouter } from 'react-router';
import { GuestOnly, RequireAuth } from '@/features/auth';
import { AddBookPage } from '@/pages/add-book/AddBookPage';
import { ImportPage } from '@/pages/import-books/ImportPage';
import { AuthPage } from '@/pages/auth/AuthPage';
import { AuthorPage } from '@/pages/book/author/AuthorPage';
import { BookPage } from '@/pages/book/BookPage';
import { EditBookPage } from '@/pages/book/EditBookPage';
import { EditWorkPage } from '@/pages/book/EditWorkPage';
import { ErrorPage } from '@/pages/error/ErrorPage';
import { WorkPage } from '@/pages/book/WorkPage';
import { LandingPage } from '@/pages/landing/LandingPage';
import { LibraryPage } from '@/pages/library/LibraryPage';
import { FeaturedListPage } from '@/pages/library/lists/FeaturedListPage';
import { ListPage } from '@/pages/library/lists/ListPage';
import { ReadersListPage } from '@/pages/library/lists/ReadersListPage';
import { SharedListPage } from '@/pages/library/lists/SharedListPage';
import { ReaderBooksPage } from '@/pages/library/reader/ReaderBooksPage';
import { ReaderPage } from '@/pages/library/reader/ReaderPage';
import { NotFoundPage } from '@/pages/not-found/NotFoundPage';
import { ForgotPage } from '@/pages/password/ForgotPage';
import { ResetPage } from '@/pages/password/ResetPage';
import { NewsPage } from '@/pages/news/NewsPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import { WelcomePage } from '@/pages/welcome/WelcomePage';
import { sections } from '@/widgets/library-header';
import { LibraryPages } from './LibraryPages';
import { RootLayout } from './RootLayout';
import { paths } from '@/shared/config/paths';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    // Something on a page broken: said so, rather than a blank screen
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <LandingPage /> },
      // A forgotten password, asked for and set anew
      { path: paths.forgot, element: <ForgotPage /> },
      { path: paths.reset, element: <ResetPage /> },
      {
        element: <GuestOnly />,
        children: [
          {
            // One screen for both: it stays mounted and changes in place
            element: <AuthPage />,
            handle: { page: 'auth' },
            children: [{ path: paths.login }, { path: paths.register }],
          },
        ],
      },
      {
        element: <LibraryPages />,
        children: [
          {
            // The reader's own: their library, their books, their settings
            element: <RequireAuth />,
            children: [
              // One page for every section of the library, each at its own
              // address
              ...sections.map((section) => ({
                path: section.path,
                element: <LibraryPage section={section.key} />,
                handle: { page: 'library' },
              })),
              { path: paths.addBook, element: <AddBookPage /> },
              { path: paths.importBooks, element: <ImportPage /> },
              { path: paths.book(':id'), element: <BookPage /> },
              { path: paths.editBook(':id'), element: <EditBookPage /> },
              { path: paths.editWork(':workKey'), element: <EditWorkPage /> },
              { path: paths.list(':id'), element: <ListPage /> },
              { path: paths.settings, element: <SettingsPage /> },
              { path: paths.news, element: <NewsPage /> },
              { path: paths.welcome, element: <WelcomePage /> },
            ],
          },
          // What anyone may look at, signed in or not: a book, a writer, a
          // reader's page, a list made public
          { path: paths.work(':workKey'), element: <WorkPage /> },
          { path: paths.author(':name'), element: <AuthorPage /> },
          { path: paths.featuredList(':id'), element: <FeaturedListPage /> },
          { path: paths.sharedList(':id'), element: <SharedListPage /> },
          {
            path: paths.readersList(':owner', ':id'),
            element: <ReadersListPage />,
          },
          { path: paths.reader(':username'), element: <ReaderPage /> },
          {
            path: paths.readerBooks(':username'),
            element: <ReaderBooksPage />,
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
