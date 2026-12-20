'use client';

import Box from '@mui/material/Box';

import { RouterLink } from 'src/routes/components';

import { cdnImage } from 'src/lib/cdn-image';
import { Star, OdImage } from 'src/layouts/od/od-ui';
import { GiftLid, useNavidad } from 'src/layouts/od/od-navidad';

import { Iconify } from 'src/components/iconify';

import { useFavorites } from '../use-favorites';

// ----------------------------------------------------------------------
// Tarjeta del catálogo editorial. Imagen cuadrada; al hover baja una cortina
// con la segunda foto, aparece el corazón y sube la barra de acción desde el
// borde inferior. Debajo: etiqueta CÓDIGO · CATEGORÍA + nombre + precio.
// `horizontal` la pone en fila (vista de lista). El estado de hover se pasa a
// los hijos con la variable --od-h (0 → 1).
// ----------------------------------------------------------------------

const BADGE_VARIANTS = {
  accent: { bgcolor: 'var(--od-accent)', color: 'var(--od-papel)' },
  neutral: { bgcolor: 'rgba(243,242,242,0.92)', color: 'var(--color-neutral-900)' },
  outline: { bgcolor: 'rgba(243,242,242,0.92)', color: 'var(--color-neutral-900)', border: '1px solid var(--color-divider)' },
};

// `gift` (número): en diciembre la foto es un regalo que se abre al hover. La
// tapa sobresale: por eso con ella el recorte es clip-path y no overflow, y la
// etiqueta se va a la esquina de abajo.
export function OdCatalogCard({ card, horizontal = false, gift }) {
  const { ids, toggle } = useFavorites();
  const isFavorite = card.favKey ? ids.includes(card.favKey) : false;
  // `card.soldOut` es un booleano propio del card (no se deduce de `card.badge`):
  // el badge es texto de presentación con prioridades ("Nuevo" gana sobre
  // "Agotado" en animalToCard), así que no puede llevar el estado real.
  const soldOut = !!card.soldOut;
  const navidad = useNavidad();
  const wrapped = navidad && gift !== undefined && !horizontal && !soldOut;

  const media = (
    <Box className={horizontal ? undefined : 'od-tilt-lg'} data-fx={horizontal ? undefined : true} sx={{ position: 'relative', flexShrink: 0, width: horizontal ? { xs: 130, sm: 200 } : '100%', aspectRatio: '1 / 1', bgcolor: 'var(--color-neutral-200)', ...(wrapped ? { clipPath: 'inset(-60% -14% 0 -14%)' } : { overflow: 'hidden' }) }}>
      <Box sx={{ position: 'absolute', inset: 0, opacity: soldOut ? 0.55 : 1, filter: soldOut ? 'grayscale(1)' : 'none' }}>
        <OdImage src={card.image} alt={card.title} label={card.title} ratio="1 / 1" radius={0} sx={{ width: 1, height: 1 }} />
      </Box>

      {/* Cortina: segunda foto que baja desde arriba al hover */}
      {!horizontal && card.image2 && card.image2 !== card.image && (
        <Box
          component="img"
          src={cdnImage(card.image2, 800)}
          alt=""
          loading="lazy"
          sx={{
            position: 'absolute',
            inset: 0,
            width: 1,
            height: 1,
            objectFit: 'cover',
            clipPath: 'inset(0 0 calc(100% - var(--od-h, 0) * 100%) 0)',
            transition: 'clip-path 700ms var(--od-ease)',
          }}
        />
      )}

      {wrapped && <GiftLid i={gift} />}

      {card.badge && (
        <Box sx={{ position: 'absolute', ...(wrapped ? { bottom: 12 } : { top: 12 }), left: 12, px: '12px', py: '5px', fontSize: 13, ...BADGE_VARIANTS[card.badgeVariant ?? 'neutral'] }}>
          {card.badge}
        </Box>
      )}

      {soldOut && (
        <Box
          sx={{
            position: 'absolute',
            top: 18,
            right: -34,
            width: 140,
            transform: 'rotate(45deg)',
            // lo no disponible va en el neutro, no en el color de la marca
            bgcolor: 'var(--od-neutro-700)',
            color: 'var(--od-neutro-100)',
            textAlign: 'center',
            py: '5px',
            fontSize: 13,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          Agotado
        </Box>
      )}

      {card.favKey && (
        <Box
          component="button"
          type="button"
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            toggle(card.favKey);
          }}
          sx={{
            position: 'absolute',
            // La banda de "Agotado" ocupa la esquina superior derecha y tapa
            // el corazón ahí; en tarjetas agotadas se recorre hacia abajo
            // para quedar debajo de la banda (verificado en vivo).
            top: soldOut ? 64 : 12,
            right: 12,
            display: 'grid',
            placeItems: 'center',
            // 44x44 en movil (aqui siempre esta visible); en escritorio solo
            // aparece al hover y se apunta con el raton.
            width: { xs: 44, md: 38 },
            height: { xs: 44, md: 38 },
            border: 0,
            borderRadius: '50%',
            cursor: 'pointer',
            fontSize: 16,
            lineHeight: 1,
            bgcolor: 'rgba(243,242,242,0.9)',
            color: isFavorite ? 'var(--color-accent-700)' : 'var(--color-neutral-700)',
            // en escritorio aparece al hover; en móvil (sin hover) siempre visible
            opacity: { xs: 1, md: 'var(--od-h, 0)' },
            transition: 'opacity 420ms ease, color 300ms',
            '&:hover': { color: 'var(--color-accent-700)' },
          }}
        >
          <Iconify icon={isFavorite ? 'solar:heart-bold' : 'solar:heart-outline'} width={18} />
        </Box>
      )}

      {/* Barra de acción que sube desde el borde inferior */}
      {!horizontal && (
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            px: '14px',
            py: '12px',
            textAlign: 'center',
            fontSize: 13,
            bgcolor: 'rgba(243,242,242,0.94)',
            color: 'var(--color-neutral-900)',
            transform: 'translateY(calc((1 - var(--od-h, 0)) * 100%))',
            transition: 'transform 700ms var(--od-ease)',
            // en móvil (sin hover) no sale: tapaba la foto y la tarjeta entera ya es el enlace
            '@media (hover: none)': { display: 'none' },
          }}
        >
          {card.addLabel}
        </Box>
      )}
    </Box>
  );

  const info = (
    <Box sx={horizontal ? { minWidth: 0, alignSelf: 'center' } : { mt: '14px' }}>
      {/* Cinta de rayitas, como el anillo del sello (BRAND.md §6) */}
      {/* Cinta de rayitas: al pasar el cursor se entinta de izquierda a derecha */}
      {!horizontal && (
        <Box sx={{ position: 'relative', mb: '12px' }}>
          <Box className="od-ticks" sx={{ opacity: 0.35 }} />
          <Box
            className="od-ticks"
            sx={{
              position: 'absolute',
              inset: 0,
              clipPath: 'inset(0 calc((1 - var(--od-h, 0)) * 100%) 0 0)',
              transition: 'clip-path 650ms var(--od-ease)',
            }}
          />
        </Box>
      )}
      <Box sx={{ mb: '10px', fontSize: 13 }}>
        <Box component="span" sx={{ color: 'var(--color-neutral-600)' }}>{card.category}</Box>
        {card.taxonLabel && (
          <Box component="span" sx={{ opacity: 0.7 }}><Star sx={{ mx: '0.6em', verticalAlign: '0' }} />{card.taxonLabel}</Box>
        )}
      </Box>
      <Box
        sx={{
          display: 'flex',
          // En un telefono la columna mide ~163px y el precio va con nowrap, asi
          // que el titulo no puede encoger por debajo de su palabra mas larga:
          // la fila se desbordaba de la tarjeta y el precio salia cortado.
          // Apilados caben los dos.
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'baseline' },
          gap: { xs: '4px', md: '14px' },
        }}
      >
        <Box component="h3" sx={{ m: 0, fontFamily: 'var(--font-heading)', fontWeight: 500, fontSize: horizontal ? 22 : 20 }}>
          {card.title}
        </Box>
        <Box sx={{ fontSize: 14, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{card.price}</Box>
      </Box>
    </Box>
  );

  return (
    <Box
      component={RouterLink}
      href={card.href}
      data-fx
      sx={{
        display: 'flex',
        flexDirection: horizontal ? 'row' : 'column',
        gap: horizontal ? { xs: '18px', md: '28px' } : 0,
        color: 'inherit',
        textDecoration: 'none',
        '--od-h': 0,
        '&:hover': { '--od-h': 1 },
        '&:hover .od-img-zoom': { transform: 'scale(1.06)' },
        ...(horizontal && { alignItems: 'stretch', py: 2.5, borderBottom: '1px solid var(--color-divider)' }),
      }}
    >
      {media}
      {info}
    </Box>
  );
}
