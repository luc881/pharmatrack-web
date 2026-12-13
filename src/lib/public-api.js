import { CONFIG } from 'src/global-config';

import { LINK_PAGES_DEFAULTS } from 'src/sections/links/link-pages-defaults';

import { cdnImage } from './cdn-image';

// ----------------------------------------------------------------------

const BASE = `${CONFIG.serverUrl}/api/v1/public/animals`;

// ponytail: fetch nativo con revalidate de 60s; si el API no responde,
// catálogo vacío en lugar de tirar el build/página
// include_unavailable=true trae también reservados/vendidos: cada superficie
// que llama getAnimals() (catálogo, home, ficha, sitemap, buscador,
// favoritos) ya sabe representar "Agotado" en vez de esconder la especie.
export async function getAnimals(params = {}) {
  const qs = new URLSearchParams({ page: 1, page_size: 100, include_unavailable: true, ...params });
  try {
    const res = await fetch(`${BASE}?${qs}`, { next: { revalidate: 60 } });
    if (!res.ok) return { data: [], total: 0 };
    return await res.json();
  } catch {
    return { data: [], total: 0 };
  }
}

// Antes 300s "porque la taxonomía cambia poco", pero ahora estos grupos
// llevan las banderas de visible/menú/destacado que se ajustan a mano desde
// el dashboard: esperar 5 minutos para ver el efecto es demasiado.
export async function getGroups() {
  try {
    const res = await fetch(`${BASE}/groups`, { next: { revalidate: 30 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

// Categorías del menú: raíces visibles y marcadas para la nav. Se resuelve en
// el servidor para que la barra salga correcta en el primer render — pedirlas
// desde el navegador hacía que parpadeara con la lista de respaldo.
export async function getNavCategories() {
  const { slugify } = await import('src/sections/catalog/utils');
  const groups = await getGroups();
  // Sin datos (API caída) devuelve null para que la barra use su lista fija en
  // vez de quedarse sin categorías.
  if (!groups.length) return null;
  return groups
    .filter((g) => g.parent_id == null && g.show_in_nav !== false)
    .map((g) => ({ title: g.name, slug: slugify(g.name) }));
}

// Taxones visibles del catalogo. Complementa a getAnimals(): una especie sin
// ejemplares no aparece alli, pero debe salir en el sitio como agotada.
export async function getSpeciesCatalog() {
  try {
    const res = await fetch(`${CONFIG.serverUrl}/api/v1/public/species`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    // Hoy es una lista pelada; si algún día se pagina como sus seis hermanos
    // ({data, total}), buildListings sigue recibiendo un array en vez de
    // tirar 500 en todo el catálogo.
    return Array.isArray(json) ? json : (json?.data ?? []);
  } catch {
    return [];
  }
}

export async function getAnimal(id) {
  try {
    const res = await fetch(`${BASE}/${id}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// Respaldo si el API no responde. Son las mismas URLs sembradas en Cloudinary
// que usa SITE_DEFAULTS del backend: aqui no hay archivos locales que servir.
const SITE_MEDIA_DEFAULTS = {
  hero_video_mp4: 'https://res.cloudinary.com/dnxavfqhj/video/upload/v1787115691/pukyu6z7wfkpqaifzmor.mp4',
  hero_video_webm: 'https://res.cloudinary.com/dnxavfqhj/video/upload/v1787115692/jjzcsbb3u6nccqmydh9z.webm',
  hero_poster: 'https://res.cloudinary.com/dnxavfqhj/image/upload/v1787115694/bbrlmcwkgjngvme9thzu.jpg',
  // 1080p del mismo clip para pantallas grandes (el home lo elige con <source media>)
  hero_video_hd_mp4: 'https://res.cloudinary.com/dnxavfqhj/video/upload/v1793566451/aqtfhnwymzmnsw79gyb2.mp4',
  hero_video_hd_webm: 'https://res.cloudinary.com/dnxavfqhj/video/upload/v1793566454/jymambvcetnovw62bsok.webm',
  moss_tall: 'https://res.cloudinary.com/dnxavfqhj/image/upload/v1787115695/bfqjr7t2tu5vrl0mdkhr.jpg',
  moss_wide: 'https://res.cloudinary.com/dnxavfqhj/image/upload/v1787115697/no2ujblgtav0rjemgpix.jpg',
  leaf_litter: 'https://res.cloudinary.com/dnxavfqhj/image/upload/v1787115698/rmkknlujheewmo2isf8l.jpg',
  terrarium: 'https://res.cloudinary.com/dnxavfqhj/image/upload/v1787115699/acknugtzwqg7iecawvbu.jpg',
  isopod_zebra: 'https://res.cloudinary.com/dnxavfqhj/image/upload/v1787115701/gjcseewc5tclvmflhkpt.png',
  isopod_cubaris: 'https://res.cloudinary.com/dnxavfqhj/image/upload/v1787115702/ko1qxvsltrlgb2d6ltjd.png',
};

const SITE_DEFAULTS = {
  show_category_browse: true,
  shipping_enabled: true,
  checkout_mode: 'whatsapp',
  promo_codes_enabled: false,
  media: SITE_MEDIA_DEFAULTS,
  // cinta de novedades: mismo default que el API (por si no responde)
  ticker: ['Entrega en persona en CDMX', 'Coordinamos por WhatsApp', 'Apartas con el 50%'],
};

// Pasa las 9 URLs de media por la optimización de Cloudinary (f_auto, q_auto,
// dpr_auto). cdn-image.js ya solo toca /image/upload/, así que los 2 slots de
// video pasan intactos sin trato especial aquí.
function withCdnMedia(site) {
  return { ...site, media: Object.fromEntries(Object.entries(site.media).map(([k, v]) => [k, cdnImage(v)])) };
}

// Ajustes públicos del sitio (p. ej. show_category_browse). Si el API no
// responde, defaults sensatos para no romper la home.
export async function getSiteSettings() {
  try {
    const res = await fetch(`${CONFIG.serverUrl}/api/v1/settings/site`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return withCdnMedia(SITE_DEFAULTS);
    const site = await res.json();
    // Un 200 con forma inesperada (p. ej. tras un rollback a una versión sin
    // `media`) también se mezcla sobre los defaults: layout.jsx hace
    // site.media.hero_poster en el layout raíz, y un TypeError ahí tumba
    // TODAS las rutas, incluida la 404.
    return withCdnMedia({ ...SITE_DEFAULTS, ...site, media: { ...SITE_MEDIA_DEFAULTS, ...site.media } });
  } catch {
    return withCdnMedia(SITE_DEFAULTS);
  }
}

// Revisa el carrito contra el catálogo (disponibilidad, precio, tope). Público
// (no requiere sesión): el carrito puede ser anónimo.
export async function validateCart(items) {
  try {
    const res = await fetch(`${CONFIG.serverUrl}/api/v1/shop/cart/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ----------------------------------------------------------------------
// Artículos de divulgación (solo publicados)

const ARTICLES = `${CONFIG.serverUrl}/api/v1/public/articles`;

export async function getArticles() {
  try {
    const res = await fetch(ARTICLES, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getArticle(id) {
  try {
    const res = await fetch(`${ARTICLES}/${id}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ----------------------------------------------------------------------
// Fichas de cuidados (solo publicadas, de cualquier grupo; ver /fichas)

const CARE_SHEETS = `${CONFIG.serverUrl}/api/v1/public/care-sheets`;

// Índice: una fila por ficha, sin cuerpo (trae available_count)
export async function getCareSheets() {
  try {
    const res = await fetch(CARE_SHEETS, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getCareSheet(slug) {
  try {
    const res = await fetch(`${CARE_SHEETS}/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// Productos con show_online (insumos de terrario, granel, etc.)
export async function getProducts() {
  try {
    const res = await fetch(`${CONFIG.serverUrl}/api/v1/public/products`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getProduct(id) {
  try {
    const res = await fetch(`${CONFIG.serverUrl}/api/v1/public/products/${id}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// Contenido de /links (se edita en el dashboard). Si el API no responde o
// devuelve algo raro, el contenido con el que se publicó: el QR del ticket no
// puede quedarse en blanco.
export async function getLinkPages() {
  try {
    const res = await fetch(`${CONFIG.serverUrl}/api/v1/settings/link-pages`, { next: { revalidate: 60 } });
    if (!res.ok) return LINK_PAGES_DEFAULTS;
    const data = await res.json();
    return data?.pages?.links ? data : LINK_PAGES_DEFAULTS;
  } catch {
    return LINK_PAGES_DEFAULTS;
  }
}
