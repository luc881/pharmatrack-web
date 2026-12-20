import { OdLayout } from 'src/layouts/od/od-layout';
import { getGroups, getAnimals, getProducts, getArticles, getCareSheets, getSiteSettings } from 'src/lib/public-api';

import { buildListings } from 'src/sections/catalog/utils';
import { OdHomeView } from 'src/sections/home/od/od-home-view';

// ----------------------------------------------------------------------

export default async function Page() {
  const [{ data: animals }, products, articles, site, careSheets, groups] = await Promise.all([
    getAnimals(),
    getProducts(),
    getArticles(),
    getSiteSettings(),
    getCareSheets(),
    getGroups(),
  ]);

  const listings = buildListings(animals);

  return (
    <OdLayout homeMasthead>
      <OdHomeView species={listings} groups={groups} products={products} articles={articles} careSheets={careSheets} media={site.media} ticker={site.ticker} />
    </OdLayout>
  );
}
