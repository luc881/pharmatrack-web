import { notFound, permanentRedirect } from 'next/navigation';

import { CONFIG } from 'src/global-config';
import { OdLayout } from 'src/layouts/od/od-layout';
import { sheetTitle, sheetForSpecies } from 'src/lib/care-sheets';
import {
  getAnimal,
  getGroups,
  getAnimals,
  getCareSheet,
  getCareSheets,
  getSiteSettings,
  getSpeciesCatalog,
} from 'src/lib/public-api';

import { renderInline } from 'src/sections/care-sheets/sheet-markdown';
import { OdCatalogView } from 'src/sections/catalog/od/od-catalog-view';
import { OdSpeciesDetailsView } from 'src/sections/catalog/od/od-species-details-view';
import {
  varietyOf,
  groupBySlug,
  rootGroupOf,
  groupPathOf,
  listingSlug,
  buildListings,
  scientificName,
  saleFormatLabel,
  listingsInGroup,
  parseListingParam,
} from 'src/sections/catalog/utils';

// ----------------------------------------------------------------------

// Un solo segmento dinámico:
//   /catalogo/cubaris-murina-papaya-m12 → listado de un morph
//   /catalogo/gecko-crestado-s3         → listado de una especie (sin morph)
//   /catalogo/aracnidos                 → categoría raíz
//   /catalogo/gecko-crestado-3          → slug viejo de especie (redirige a -s3)
//   /catalogo/6                         → URL vieja de animal (redirige a su listado)
const isLegacyAnimalId = (param) => /^\d+$/.test(param);

// Resuelve un listado (morph o especie) del listado agrupado
const findListing = (listings, parsed) => {
  if (parsed.type === 'combo') return listings.find((i) => i.key === `c${parsed.ids.join('x')}`);
  if (parsed.type === 'morph') return listings.find((i) => i.morph?.id === parsed.id);
  // species / legacy-species: el listado nominal de la especie, o el primero de esa especie
  return (
    listings.find((i) => !i.morphs.length && i.species.id === parsed.id) ||
    listings.find((i) => i.species.id === parsed.id)
  );
};

async function loadCatalog() {
  const [{ data: animals }, groups, taxa] = await Promise.all([getAnimals(), getGroups(), getSpeciesCatalog()]);
  return {
    groups,
    listings: buildListings(animals, taxa),
  };
}

// Sin lista previa: cada página se arma en su primera visita y queda en la
// caché de Vercel; se refresca sola en segundo plano según el revalidate de
// sus fetch. Sin esto se armaba en cada visita.
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }) {
  const { id: param } = await params;

  if (isLegacyAnimalId(param)) {
    const animal = await getAnimal(param);
    if (!animal?.species) return { title: 'No encontrado' };
    permanentRedirect(`/catalogo/${listingSlug(animal.species, varietyOf(animal))}`);
  }

  const { groups, listings } = await loadCatalog();
  const parsed = parseListingParam(param);

  if (parsed) {
    const item = findListing(listings, parsed);
    if (!item) return { title: 'No encontrado' };
    if (param !== item.slug) permanentRedirect(`/catalogo/${item.slug}`);

    const sci = scientificName(item.species);
    const title = item.title !== sci ? `${item.title} — ${sci}` : sci;
    const format = saleFormatLabel(item.species);
    const description =
      item.description?.split('\n')[0]?.slice(0, 300) ??
      `${item.title} (${sci}) en venta${format ? ` — ${format.toLowerCase()}` : ''}. Criado en Opuntia Den, CDMX.`;

    return {
      title,
      description,
      alternates: { canonical: `/catalogo/${item.slug}` },
      openGraph: {
        title,
        description,
        images: [item.photos[0] ?? item.taxonPhoto ?? CONFIG.ogImage],
      },
    };
  }

  const category = groupBySlug(param, groups);
  if (!category) return { title: 'No encontrado' };

  return {
    title: `${category.name} en venta`,
    description: `${category.name} disponibles con fotos, precios y procedencia legal.`,
  };
}

export default async function Page({ params }) {
  const { id: param } = await params;

  // URLs viejas /catalogo/{animal_id}: redirige al listado de su morph/especie
  if (isLegacyAnimalId(param)) {
    const animal = await getAnimal(param);
    if (!animal?.species) notFound();
    permanentRedirect(`/catalogo/${listingSlug(animal.species, varietyOf(animal))}`);
  }

  const { groups, listings } = await loadCatalog();
  const parsed = parseListingParam(param);

  if (parsed) {
    const item = findListing(listings, parsed);
    if (!item) notFound();
    // slug desactualizado o manipulado → URL canónica (evita duplicados en Google)
    if (param !== item.slug) permanentRedirect(`/catalogo/${item.slug}`);

    const root = rootGroupOf(item.species, groups);
    // Cadena completa raíz → subgrupo (Crustáceos → Isópodos) para el breadcrumb
    // y el chip del subgrupo en el detalle.
    const categoryPath = groupPathOf(item.species, groups);

    // Relacionados: mismos listados de la categoría raíz, sin repetir el actual
    const related = listings
      .filter((i) => i.key !== item.key && rootGroupOf(i.species, groups)?.id === root?.id)
      .slice(0, 8);

    const site = await getSiteSettings();
    // Si la especie tiene ficha de cuidados, la sección de cuidados sale de ahí
    const sheetRow = sheetForSpecies(await getCareSheets(), item.species.id);
    const guide = sheetRow && (await getCareSheet(sheetRow.slug));
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: item.title,
      description: item.description ?? `${scientificName(item.species)} en venta en ${CONFIG.appName}.`,
      ...(item.photos.length ? { image: item.photos } : item.taxonPhoto ? { image: [item.taxonPhoto] } : {}),
      // AggregateOffer exige lowPrice/highPrice: sin ejemplares (minPrice
      // null) el bloque completo se omite en vez de publicar un dato
      // estructurado inválido.
      ...(item.minPrice == null
        ? {}
        : {
            offers: {
              '@type': 'AggregateOffer',
              lowPrice: item.minPrice,
              highPrice: item.maxPrice,
              priceCurrency: 'MXN',
              availability: item.count > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              url: `${CONFIG.siteUrl}/catalogo/${item.slug}`,
            },
          }),
    };

    return (
      <OdLayout hideTabBar>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <OdSpeciesDetailsView
          item={item}
          categoryPath={categoryPath}
          related={related}
          shippingEnabled={site.shipping_enabled !== false}
          guide={
            guide && {
              slug: guide.slug,
              title: sheetTitle(guide),
              summary: guide.summary,
              origin: guide.origin ?? null,
              difficulty: guide.difficulty ?? null,
              facts: guide.facts,
              taxonomy: guide.taxonomy,
              // Lo básico admite cursivas: se pasa ya en HTML
              basics: guide.basics.map(renderInline),
            }
          }
        />
      </OdLayout>
    );
  }

  const category = groupBySlug(param, groups);
  if (!category) notFound();

  const filtered = listingsInGroup(listings, category, groups);

  return (
    <OdLayout sideArt={false}>
      <OdCatalogView items={filtered} category={category} />
    </OdLayout>
  );
}
