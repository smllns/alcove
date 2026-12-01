import { Outlet } from 'react-router';
import { Analytics } from '@vercel/analytics/react';
import { GoldGradient } from '@/shared/ui/Stars';
import { PageScroll } from './PageScroll';
import { useFollowNotifications } from './useFollowNotifications';

// Around every page: each scrolls in a box of its own, opening at its top
// and found again where it was left going back (PageScroll). The gold
// every star is painted with is here once for all of them, and a
// notification tapped while the app is open leads on from here, and each
// page opened is counted for Vercel's analytics (on the site it's deployed
// to; nothing is sent from a machine it's only running on).
export function RootLayout() {
  useFollowNotifications();
  return (
    <>
      <GoldGradient />
      <Analytics />
      <PageScroll>
        <Outlet />
      </PageScroll>
    </>
  );
}
