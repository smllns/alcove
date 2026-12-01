import type { ImportCounts } from '@/entities/book/importApi';
import type { WantedCounts } from '@/entities/list/api';

// What came of bringing the books over: into the library, and into Want
// to read
export type Brought = { books?: ImportCounts; wanted?: WantedCounts };
