'use client';

import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Pill } from 'src/layouts/od/od-ui';
import { FOTOS } from 'src/lib/fotos-ambiente';
import { OdSnow } from 'src/layouts/od/od-snow';
import { OdScene } from 'src/layouts/od/od-scene';
import { OdLights } from 'src/layouts/od/od-lights';
import { OdReveal } from 'src/layouts/od/od-motion';
import { OdInkText } from 'src/layouts/od/od-ink-text';
import { OdMasthead } from 'src/layouts/od/od-masthead';
import { SectionHead } from 'src/layouts/od/od-ornaments';
import { WarmImages } from 'src/layouts/od/od-warm-images';
import { OdSmoothScroll } from 'src/layouts/od/od-smooth-scroll';
import { gsap, prefersReducedMotion } from 'src/layouts/od/od-gsap';
import { useNavCategories } from 'src/layouts/nav-categories-context';
import { useOffscreenPause } from 'src/layouts/od/use-offscreen-pause';

import { OdCatalogCard } from 'src/sections/catalog/od/od-catalog-card';
import { groupBySlug, listingsInGroup } from 'src/sections/catalog/utils';
import { animalToCard, productToCard } from 'src/sections/catalog/od/od-catalog-view';

import { OdFaq } from './od-faq';
import { OdCierre } from './od-cierre';
import { OdCifras } from './od-cifras';
import { OdFichas } from './od-fichas';
import { OdInsumos } from './od-insumos';
import { useHeroIntro } from './use-hero-intro';
import { OdDivulgacion } from './od-divulgacion';
import { usePhotoMotion } from './use-photo-motion';
import { ADORNOS, AdornoPicker } from './od-disponibles-navidad';
import { OdTrustBar, OdHowToBuy, OdCategoryIndex } from './od-home-blocks';

// ----------------------------------------------------------------------
// Home del rediseño editorial, reordenado (2026-10) según pautas de UX de
// e-commerce: propuesta + dos CTA en el hero, confianza justo debajo, lo que
// hay en existencia antes que la historia de marca, y nada que avance solo.
// Orden (2026-11): hero, confianza, el criadero, banda de cifras, disponibles
// (cuadrícula), todo para tu terrario (encabezado + tira de insumos),
// categorías, cómo comprar, fichas de cuidados (escena), divulgación,
// preguntas y cierre.
// ----------------------------------------------------------------------

// Las seis imagenes decorativas ya no son archivos del repo: llegan del blob
// de ajustes (Dashboard -> Sitio web -> Media).
const buildImg = (media) => ({
  mossTall: media.moss_tall,
  leafLitter: media.leaf_litter,
  isopodZebra: media.isopod_zebra,
  terrarium: media.terrarium,
  isopodCubaris: media.isopod_cubaris,
  mossWide: media.moss_wide,
});


const HD_MEDIA = '(min-width: 1440px), (min-width: 900px) and (min-resolution: 1.5dppx)';

const firstLine =(text) => (text ?? '').split('\n').filter(Boolean)[0] ?? '';

// `festive` (temporada navideña): nieve y foquitos en la portada, saludo,
// cactus con luces y foquitos sobre el pie. 'pagina' = la
// nieve de escritorio la pone la ruta sobre toda la página.
export function OdHomeView({ species = [], groups = [], products = [], articles = [], careSheets = [], media, ticker, festive }) {
  const categories = useNavCategories();
  const IMG = buildImg(media);


  // fotos de ambiente provisionales (ver src/lib/fotos-ambiente.js)
  const CAT_IMAGES = [FOTOS.isopodoAmarillo.src, FOTOS.terrario.src, FOTOS.isopodoMusgo.src, FOTOS.isopodoBlanco.src, FOTOS.fichas.src, FOTOS.divulgacion.src];

  // Lo que tiene existencias primero y, entre iguales, lo más nuevo.
  const sorted = [...species].sort((a, b) => b.count - a.count || b.latestId - a.latestId);
  // "Disponibles ahora": solo lo que tiene existencias. Si no hay nada en
  // existencia se cae a la selección de siempre para no dejar la sección vacía.
  // Solo lo que tiene foto (sin recuadros de relleno), y de preferencia en
  // existencia; si no queda nada con foto, la sección no sale.
  const withPhoto = sorted.filter((s) => s.photos?.[0] ?? s.taxonPhoto);
  const inStock = withPhoto.filter((s) => s.count > 0);
  const selection = (inStock.length ? inStock : withPhoto).slice(0, 8);

  // insumos para "Todo para tu terrario": productos reales + sus categorías
  const terrario = products.slice(0, 10).map((p) => ({ ...productToCard(p), description: firstLine(p.description) }));
  const fichas = careSheets.map((f) => ({
    key: f.slug,
    href: paths.careSheet(f.slug),
    image: f.cover,
    category: f.group?.name ?? 'Ficha',
    title: f.common_name || f.scientific_name,
    scientific: f.scientific_name,
    difficulty: f.difficulty,
  }));
  // los ejemplares de id más alto son los recién llegados → badge "Nuevo"
  const newestIds = new Set(
    [...species].sort((a, b) => b.latestId - a.latestId).slice(0, 2).map((s) => s.key)
  );

  // Índice de categorías: grupos del menú + insumos. Foto y conteo salen de
  // los listados del grupo y de sus subgrupos (las especies cuelgan de
  // Isópodos, no de Crustáceos).
  const catItems = [
    ...(categories ?? []).map((c, i) => {
      const group = groupBySlug(c.slug, groups);
      const inGroup = group ? listingsInGroup(species, group, groups) : [];
      const groupStock = inGroup.filter((s) => s.count > 0);
      const available = groupStock.length;
      // fotos para la vista previa: una distinta en cada hover, de lo
      // disponible primero
      const photoOf = (s) => s.photos?.[0] ?? s.taxonPhoto;
      const photos = (groupStock.some(photoOf) ? groupStock : inGroup).map(photoOf).filter(Boolean);
      return {
        title: c.title,
        href: paths.catalogCategory(c.slug),
        img: photos[0] ?? CAT_IMAGES[i % CAT_IMAGES.length],
        photos,
        meta: available ? `${available} disponibles` : 'Ver especies',
      };
    }),
    ...(products.length
      ? [{
          title: 'Sustratos y accesorios',
          href: paths.catalogCategory('sustratos-y-accesorios'),
          img: products.map((p) => p.image).find(Boolean) ?? IMG.terrarium,
          meta: `${products.length} productos`,
        }]
      : []),
  ];

  const [adorno, setAdorno] = useState(2); // nieve y hielo
  const { Topper, Outer, grid } = (festive && ADORNOS[adorno]) || {};

  const heroRef = useRef(null);
  const grainRef = useRef(null);
  useHeroIntro(heroRef);
  const grainTween = useRef(null);
  useEffect(() => {
    // En celular el grano queda quieto: en pantalla chica el temblor casi no
    // se ve y era un tween que corría 11 veces por segundo
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const tween = gsap.to(grainRef.current, { x: 'random(-50, 50)', y: 'random(-50, 50)', duration: 0.09, ease: 'steps(1)', repeat: -1, repeatRefresh: true });
    grainTween.current = tween;
    return () => tween.kill();
  }, []);
  // Al bajar, la portada deja de trabajar: video y temblor en pausa
  useOffscreenPause(heroRef, (hidden) => {
    const v = heroRef.current?.querySelector('[data-hero-video]');
    if (hidden) {
      v?.pause();
      grainTween.current?.pause();
    } else {
      v?.play().catch(() => {});
      grainTween.current?.resume();
    }
  });
  usePhotoMotion();

  // serie de focos colgada del borde de arriba de la sección que sigue
  const garland = festive && (
    <Box sx={{ position: 'relative', zIndex: 2, height: 0 }}>
      <OdLights wire="#3c5246" sx={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
    </Box>
  );

  return (
    <WarmImages>
      <OdSmoothScroll />

      {festive && <AdornoPicker value={adorno} onChange={setAdorno} />}

      {/* Portada estilo Aldena: el video a sangre ocupa la primera pantalla, la
          barra de enlaces y el nombre gigante van encima, y abajo el lema con
          los botones. Grano y velo para que el texto se lea sobre el video. */}
      <Box ref={heroRef} component="section" data-dark="1" className="od-grain" sx={{ position: 'relative', height: { xs: '92svh', md: '100svh' }, minHeight: 600, overflow: 'hidden', color: 'var(--od-papel)' }}>
        <Box
          component="video"
          data-hero-video
          autoPlay
          muted
          loop
          playsInline
          poster={media.hero_poster}
          sx={{ position: 'absolute', inset: 0, width: 1, height: 1, objectFit: 'cover', bgcolor: 'var(--od-noche)' }}
        >
          {/* pantallas grandes (o retina) piden el 1080p; el resto, el 720p ligero.
              ponytail: el original de Coverr es 1080p; en 4K lo disimula el grano */}
          <source src={media.hero_video_hd_webm} type="video/webm" media={HD_MEDIA} />
          <source src={media.hero_video_hd_mp4} type="video/mp4" media={HD_MEDIA} />
          <source src={media.hero_video_webm} type="video/webm" />
          <source src={media.hero_video_mp4} type="video/mp4" />
        </Box>
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'linear-gradient(180deg, rgba(22,27,25,0.62) 0%, rgba(22,27,25,0.12) 38%, rgba(22,27,25,0.18) 58%, rgba(22,27,25,0.72) 100%)',
          }}
        />
        {/* grano de película: el ruido de la marca, más marcado y temblando */}
        <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <Box ref={grainRef} sx={{ position: 'absolute', inset: '-60px', backgroundImage: 'var(--od-noise)', backgroundSize: '200px', opacity: 0.45, mixBlendMode: 'overlay' }} />
        </Box>

        {festive && <OdSnow sx={festive === 'pagina' ? { display: { md: 'none' } } : undefined} />}

        <OdMasthead />
        {festive && <OdLights sx={{ position: 'absolute', top: { xs: 64, md: 58 }, left: 0, right: 0 }} size={{ xs: 13, md: 16 }} wire="#3c5246" />}

        {/* Nombre gigante: el título de la página */}
        <Box sx={{ position: 'absolute', left: 0, right: 0, top: festive ? { xs: 124, md: 124 } : { xs: 92, md: 84 }, px: { xs: '14px', md: '24px' }, textAlign: 'center' }}>
          <Box data-hero-kicker sx={{ mb: { xs: 0.5, md: 1 }, fontSize: 'clamp(15px, 1.25vw, 21px)', opacity: 0.9 }}>
            Criadero de invertebrados{festive && ' · Felices fiestas'}
          </Box>
          <Box
            component="h1"
            data-hero-word
            aria-label="Opuntia Den, criadero de invertebrados en Ciudad de México"
            sx={{
              m: 0,
              fontFamily: 'var(--font-heading)',
              fontWeight: 400,
              // la palabra mide ~4.16em: llena el ancho sin cortarse, con tope en 4K
              fontSize: 'min(calc((100vw - 56px) / 4.3), 440px)',
              lineHeight: 0.86,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
            }}
          >
            Opuntia
          </Box>
        </Box>

        {/* Abajo: lema, frase y botones a la izquierda; datos a la derecha */}
        <Box
          data-hero-bottom
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: { xs: 28, md: 44 },
            px: { xs: '18px', md: 'var(--od-gutter)' },
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 4,
          }}
        >
          <Box sx={{ maxWidth: 560 }}>
            <Box component="p" sx={{ m: 0, fontFamily: 'var(--font-heading)', fontSize: 'clamp(34px, 4.2vw, 64px)', lineHeight: 1.02 }}>
              Historia natural
            </Box>
            <Box component="p" sx={{ mt: 1.75, mb: 0, maxWidth: '42ch', fontSize: { xs: 15, md: 17 }, lineHeight: 1.6, opacity: 0.9 }}>
              Isópodos y colémbolos criados en casa, con su ficha de cuidados. Entrega en persona en la CDMX.
            </Box>
            <Box sx={{ mt: 3, display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Pill variant="light" href={paths.catalog}>
                Ver catálogo
              </Pill>
              <Pill variant="outline" href="#como-comprar">
                Cómo comprar
              </Pill>
            </Box>
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'block' }, textAlign: 'right', fontSize: 15, lineHeight: 1.5, opacity: 0.85 }}>
            Isópodos, colémbolos,
            <br />
            sustratos y bioactivo
            <br />
            <br />
            Entrega en persona,
            <br />
            Ciudad de México
          </Box>
        </Box>
        {/* Pista de scroll: lleva a lo disponible, con una línea que "cae" */}
        <Box
          component="a"
          href="#disponibles"
          sx={{
            position: 'absolute',
            left: '50%',
            bottom: 22,
            transform: 'translateX(-50%)',
            // en móvil se encimaba con los botones de la portada
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.25,
            fontSize: 13,
            color: 'rgba(246,245,241,0.85)',
            textDecoration: 'none',
            '&:hover': { color: '#fff' },
          }}
        >
          Disponibles
          <Box component="span" sx={{ position: 'relative', width: '1px', height: 34, overflow: 'hidden', bgcolor: 'rgba(246,245,241,0.25)' }}>
            <Box component="span" sx={{ position: 'absolute', inset: 0, bgcolor: '#f6f4f1', animation: 'odCue 1.8s var(--od-ease) infinite' }} />
          </Box>
        </Box>
      </Box>

      <OdTrustBar />

      {/* El criadero debajo de la barra de confianza, compacto y al estilo Aldena: foto
          cuadrada chica con el título encima y el botón abajo a la izquierda;
          a la derecha la declaración en sans (Inter) que se entinta al bajar. */}
      {/* claro (antes oscuro): así no se funde con la banda de cifras, que va justo después */}
      <Box component="section" sx={{ position: 'relative', px: { xs: '18px', md: 'var(--od-gutter)' }, py: { xs: '64px', md: '110px' }, color: 'var(--od-musgo-900)' }}>
        <Box sx={{ position: 'relative', mx: 'auto', maxWidth: 1180, display: 'grid', gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' }, alignItems: 'start' }}>
          <Box>
            {/* el cactus 3D, sin fondo y girando (en celular, la foto de respaldo) */}
            <OdScene
              scene={festive ? 'cactusNavidad' : 'cactus'}
              fallbackSrc={festive ? '/3d/cactus-navidad.webp' : FOTOS.criadero.src}
              fallbackLabel={festive ? 'Cactus con luces y estrella de Navidad' : 'Terrarios con musgo bajo una lámpara'}
              fallbackSx={festive && { bgcolor: 'transparent' }}
              ratio="3 / 5" sx={{ width: { xs: 220, md: 'clamp(300px, 24vw, 440px)' } }} />
            <Box component="h2" sx={{ m: 0, mt: { xs: 2, md: 2.5 }, fontFamily: 'var(--font-heading)', fontStyle: 'italic', fontWeight: 400, fontSize: { xs: 24, md: 28 } }}>
              El criadero
            </Box>
            <Box sx={{ mt: { xs: 3, md: 4 } }}>
              <Pill href={paths.breeding}>Conoce el criadero</Pill>
            </Box>
          </Box>
          <Box sx={{ fontFamily: 'var(--od-font-body)', fontWeight: 600, fontSize: 'clamp(28px, 3vw, 48px)', lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            <OdInkText>
              {[
                'Un criadero pequeño con registro largo: cada colonia se documenta y viaja con sus parámetros.',
                'Las catorce especies en cultivo nacen en casa, y cada ejemplar sale con su ficha de origen y se entrega en persona en la Ciudad de México.',
              ]}
            </OdInkText>
          </Box>
        </Box>
      </Box>


      {/* Banda de cifras: marquesina que sigue al scroll + cifras que ruedan */}
      {garland}
      <OdCifras />

      {/* Disponibles ahora: cuadrícula de la tienda (taste: surtido en
          cuadrícula pareja, 4 por fila y 2 en celular, nombre y precio bajo la
          foto). Misma tarjeta que el catálogo. */}
      {selection.length > 0 && (
        <Box component="section" id="disponibles" sx={{ px: { xs: '18px', md: 'var(--od-gutter)' }, py: { xs: '64px', md: '110px' }, scrollMarginTop: 80 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap', mb: { xs: 3, md: 5 } }}>
            <SectionHead mask title={inStock.length ? 'Disponibles ahora' : 'Nuestra selección'} size="clamp(28px, 3.4vw, 48px)" />
            <Link component={RouterLink} href={paths.catalog} sx={{ fontSize: 15, color: 'inherit', textDecoration: 'none' }}>
              Ver todo el catálogo →
            </Link>
          </Box>
          <Box sx={{ display: 'grid', gap: { xs: '32px 14px', md: '44px 28px' }, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, ...grid }}>
            {selection.slice(0, 8).map((item, i) => (
              <OdReveal key={item.key} delay={Math.min(i, 8) * 0.05} sx={{ minWidth: 0, position: 'relative' }}>
                <OdCatalogCard card={animalToCard(item, newestIds.has(item.key))} topper={Topper && <Topper i={i} />} />
                {Outer && <Outer i={i} />}
              </OdReveal>
            ))}
          </Box>
        </Box>
      )}

      {/* Explora por categoría (entre cifras e insumos: separa los dos bloques oscuros) */}
      {catItems.length > 0 && (
        <Box component="section" sx={{ position: 'relative', px: { xs: '18px', md: 'var(--od-gutter)' }, py: { xs: '64px', md: '110px' } }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap', pb: 3.75 }}>
            <SectionHead mask title="Compra por categoría" size="clamp(28px, 3.4vw, 48px)" />
            <Link component={RouterLink} href={paths.catalog} className="od-link" sx={{ fontSize: 15, color: 'inherit', textDecoration: 'none', '&:hover': { color: 'var(--color-accent-700)' } }}>
              Ver todo el catálogo →
            </Link>
          </Box>
          <OdCategoryIndex items={catItems} />
        </Box>
      )}

      {/* Insumos: «Vitrina» oscura (lista + foto grande con cortina) */}
      {terrario.length > 0 && garland}
      {terrario.length > 0 && <OdInsumos items={terrario} />}

      {/* Cómo comprar */}
      <OdHowToBuy />


      {/* Fichas de cuidados: arco con la escena 3D del libro que se abre a la
          lista con foto (od-fichas.jsx) */}
      {fichas.length > 0 && <OdFichas items={fichas} festive={festive} />}

      {/* Divulgación (editorial en filas) */}
      {/* guirnalda de pino: una onda de ancho fijo que se repite sin costura */}
      {festive && articles.length > 0 && (
        <Box aria-hidden sx={{ height: { xs: 96, md: 120 }, mb: { xs: '-40px', md: '-50px' }, background: 'url(/3d/guirnalda-pino.webp) top center / auto 100% repeat-x' }} />
      )}
      <OdDivulgacion articles={articles} />

      {/* Preguntas frecuentes (ancla #preguntas del masthead) */}
      {garland}
      <OdFaq mossTall={IMG.mossTall} />
      {/* Cierre con el degradado prisma (reemplaza a la suscripción) */}
      <OdCierre ticker={ticker} media={media} />
      {/* cuelga sobre el borde de arriba del pie */}
      {garland}
    </WarmImages>
  );
}
