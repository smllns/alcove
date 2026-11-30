// Where each of the app's pages is, in one place, so a page's address is
// never spelled out twice
export const paths = {
  home: '/',
  login: '/login',
  register: '/register',
  // A forgotten password: the link to a new one asked for, and set from it
  forgot: '/forgot',
  reset: '/reset',
  library: '/library',
  places: '/library/places',
  profile: '/library/profile',
  stats: '/library/stats',
  lists: '/library/lists',
  list: (id: string) => `/library/lists/${id}`,
  // A list being begun, kept once something's done in it (ListPage)
  newList: '/library/lists/new',
  // Another reader's public list, and one a reader made on Open Library
  sharedList: (id: string) => `/library/lists/shared/${id}`,
  readersList: (owner: string, id: string) =>
    `/library/lists/readers/${owner}/${id}`,
  // One of the lists every reader sees (Open Library's)
  featuredList: (id: string) => `/library/lists/featured/${id}`,
  addBook: '/library/add',
  // Books brought over from Goodreads or StoryGraph
  importBooks: '/library/import',
  // Another reader's page, by their username, and all their books (`show`:
  // only those the reader has too)
  reader: (username: string) => `/library/readers/${username}`,
  readerBooks: (username: string, show?: 'yours') =>
    `/library/readers/${username}/books${show ? `?show=${show}` : ''}`,
  settings: '/settings',
  // Where alcove's team writes its news
  news: '/settings/news',
  welcome: '/welcome',
  book: (id: string) => `/library/books/${id}`,
  // A book from the catalogue, not on the reader's shelves (yet)
  work: (workKey: string) => `/library/works/${workKey}`,
  // One of those typed into the lists by hand, changed
  editWork: (workKey: string) => `/library/works/${workKey}/edit`,
  // A writer, by their name as one of the reader's books has it (spelled
  // out safely, but for the router's pattern, ':name')
  author: (name: string) =>
    `/library/authors/${name.startsWith(':') ? name : encodeURIComponent(name)}`,
  // `step`: open on the reader's own copy, rather than the book itself
  editBook: (id: string, step?: 'copy') =>
    `/library/books/${id}/edit${step ? `?step=${step}` : ''}`,
  // A home in the places, or one of its rooms, and in it, `book` found
  placeOf: (at: { home: string; room?: string }, book?: string) =>
    `/library/places?${new URLSearchParams({
      home: at.home,
      ...(at.room && { room: at.room }),
      ...(book && { book }),
    })}`,
};
