import { Suspense } from 'react';

import { OdLayout } from 'src/layouts/od/od-layout';

import { OrdersView } from 'src/sections/account/orders-view';

// ----------------------------------------------------------------------

export const metadata = {
  title: 'Mis pedidos',
  robots: { index: false },
};

export default function Page() {
  return (
    <OdLayout sideArt={1200}>
      {/* useSearchParams pide Suspense al prerenderizar */}
      <Suspense>
        <OrdersView />
      </Suspense>
    </OdLayout>
  );
}
