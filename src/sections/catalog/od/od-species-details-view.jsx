'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Portal from '@mui/material/Portal';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { fCurrency } from 'src/utils/format-number';

import { CONFIG } from 'src/global-config';
import { OdReveal } from 'src/layouts/od/od-motion';
import { usePausa, OdPauseNote } from 'src/layouts/od/od-pausa';
import { OdImage, SciName, Display } from 'src/layouts/od/od-ui';
import { GIFT_SPACE, useNavidad } from 'src/layouts/od/od-navidad';
import { NoteBox, LeafDivider, SectionHead, NumberedKicker } from 'src/layouts/od/od-ornaments';

import { Iconify } from 'src/components/iconify';

import { useCart } from '../use-cart';
import { shopInfoFor } from '../shop-info';
import { useFavorites } from '../use-favorites';
import { animalToCard } from './od-catalog-view';
import { OdCatalogCard } from './od-catalog-card';
import { scientificName, saleFormatLabel, PIECE_SEX_LABELS } from '../utils';

// ----------------------------------------------------------------------
// Ficha de producto editorial. Reutiliza la lógica de carrito (cart.add, misma
// llave con escala de precio), favoritos y WhatsApp; solo cambia la piel.
// ----------------------------------------------------------------------

// Campos de la ficha de cuidados (los mismos que existen en el backend)
const CARE_FIELDS = [
  { key: 'origin', label: 'Origen' },
  { key: 'temperature', label: 'Temperatura' },
  { key: 'humidity', label: 'Humedad' },
  { key: 'adult_size', label: 'Tamaño' },
  { key: 'difficulty', label: 'Dificultad' },
  { key: 'rarity', label: 'Rareza' },
];

const paraSx = { m: 0, mb: '20px', maxWidth: '68ch', fontSize: 16, lineHeight: 1.85 };

export function OdSpeciesDetailsView({ item, categoryPath = [], related = [], shippingEnabled = true, guide = null }) {
  const navidad = useNavidad();
  const { species, key, slug, photos, morphs, minPrice, maxPrice, compareAt = null, count = null, exact = false, taxonPhoto = null, lots = [] } = item;

  // Agotado: el listado existe (fotos/descripción de la especie) pero no
  // queda ningún ejemplar disponible para cotizar hoy — mismo criterio que
  // el badge "Agotado" de las tarjetas (animalToCard, count === 0).
  const soldOut = count === 0;
  // En pausa (Ajustes de la tienda) se ve todo, pero no se agrega
  const pausa = usePausa();
  const blocked = soldOut || !!pausa;

  const rootGroup = categoryPath[0] ?? null;
  const leafGroup = categoryPath[categoryPath.length - 1] ?? null;

  const { ids, toggle } = useFavorites();
  const isFavorite = ids.includes(key);
  const cart = useCart();
  const [added, setAdded] = useState(false);

  const sci = scientificName(species);
  const title = item.title ?? species.common_name ?? sci;
  const formatLabel = saleFormatLabel(species);

  const tiers = species.price_tiers ?? [];
  const [tierIndex, setTierIndex] = useState(0);
  const selectedTier = tiers[tierIndex];

  // «Por pieza» con varios lotes (sin sexar, hembras, machos): se elige cuál
  const [lotIndex, setLotIndex] = useState(0);
  const lot = lots.length > 1 ? lots[Math.min(lotIndex, lots.length - 1)] : null;
  const lotLabel = lot ? PIECE_SEX_LABELS[lot.sex] ?? lot.sex : null;

  // Con paquetes/colonias (tiers) el conteo de ejemplares no es 1:1 con
  // paquetes comprables, así que ahí se conserva el tope fijo de 9.
  // Tope por existencias solo con pago en línea (exact); por WhatsApp se acuerda en el chat
  const maxQty = tiers.length || !exact ? 9 : Math.max(1, Math.min(9, lot ? lot.stock : count));

  const [qty, setQty] = useState(1);
  const [gal, setGal] = useState(0);
  const gallery = photos.length ? photos : taxonPhoto ? [taxonPhoto] : [null];
  const galIndex = Math.min(gal, gallery.length - 1);

  const whatsappText = `Hola, me interesa ${title} (${sci})${selectedTier ? ` — paquete de ${selectedTier.quantity}` : ''}${lotLabel ? ` — ${lotLabel.toLowerCase()}` : ''}`;

  const excerpt = (item.description ?? '').split('\n').filter(Boolean)[0];
  const price = selectedTier ? selectedTier.price : lot ? lot.price : minPrice;

  // Si la especie tiene ficha de cuidados (/fichas), la sección de cuidados
  // sale de ahí: es la fuente principal. Sin ficha, de los campos de la especie.
  const careColumns = guide
    ? [
        ...(guide.origin ? [{ label: 'Origen', value: guide.origin }] : []),
        ...guide.facts.map((d) => ({ label: d.label, value: d.value })),
      ]
    : CARE_FIELDS.filter((f) => species[f.key]).map((f) => ({ label: f.label, value: species[f.key] }));

  // Secciones descriptivas (solo las que tienen texto)
  // (las notas del criadero van aparte, en una nota "¿Sabías que…?")
  const sections = guide
    ? [{ kicker: 'Lo esencial', title: 'Descripción general', text: guide.summary }]
    : [
        { kicker: 'Lo esencial', title: 'Descripción general', text: item.description ?? species.description },
        { kicker: 'Ambiente', title: 'Hábitat y comportamiento', text: species.habitat },
        { kicker: 'Alimentación', title: 'Qué come', text: species.diet },
      ].filter((s) => s.text);

  const subgroup = species.genus?.group?.name;
  const taxonomy = (
    guide
      ? [
          ...guide.taxonomy.map((t) => ({ label: t.rank, value: t.name, italic: t.italic })),
          { label: 'Nombre común', value: species.common_name },
        ]
      : [
          { label: 'Grupo', value: rootGroup?.name },
          { label: 'Subgrupo', value: subgroup && subgroup !== rootGroup?.name ? subgroup : null },
          { label: 'Género', value: species.genus?.name, italic: true },
          { label: 'Especie', value: species.name, italic: true },
          { label: 'Nombre común', value: species.common_name },
        ]
  ).filter((r) => r.value);

  const difficulty = guide ? guide.difficulty : species.difficulty;
  const tags = [formatLabel, difficulty, species.rarity, ...morphs.map((m) => m.name)].filter(Boolean);

  const handleAdd = () => {
    cart.add({
      key: `${key}-${selectedTier?.quantity ?? 'u'}${lot ? `-${lot.sex}` : ''}`,
      title,
      detail: selectedTier ? `Paquete de ${selectedTier.quantity}` : lotLabel ? `${sci} · ${lotLabel}` : sci,
      price,
      qty,
      image: photos[0] ?? taxonPhoto,
      url: paths.catalogSpecies(slug),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <>
      {/* Miga de pan */}
      <Box
        component="nav"
        className="od-rise"
        sx={{
          px: { xs: '18px', md: 'var(--od-gutter)' },
          pt: { xs: 3, md: 4 },
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          fontSize: 13,
          color: 'var(--color-neutral-600)',
        }}
      >
        <Link component={RouterLink} href={paths.root} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'var(--color-accent-700)' } }}>
          Inicio
        </Link>
        <span>/</span>
        <Link component={RouterLink} href={paths.catalog} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'var(--color-accent-700)' } }}>
          Catálogo
        </Link>
        {categoryPath.map((g) => (
          <Box key={g.id} component="span" sx={{ display: 'inline-flex', gap: '10px' }}>
            <span>/</span>
            <Link component={RouterLink} href={paths.catalogCategory(g.slug)} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'var(--color-accent-700)' } }}>
              {g.name}
            </Link>
          </Box>
        ))}
        <span>/</span>
        <Box component="span" sx={{ color: 'var(--color-text)' }}>{title}</Box>
      </Box>

      {/* Galería + panel de compra */}
      <Box
        component="section"
        sx={{
          display: 'grid',
          gap: { xs: 4, md: '48px' },
          alignItems: 'start',
          px: { xs: '18px', md: 'var(--od-gutter)' },
          pt: { xs: 3, md: 4 },
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.08fr) minmax(0, 1fr)' },
        }}
      >
        {/* Galería */}
        <OdReveal sx={{ minWidth: 0 }}>
          <Box sx={{ position: 'relative' }}>
            <OdImage src={gallery[galIndex]} alt={title} label="Ejemplar adulto" ratio="4 / 5" />
            {gallery.length > 1 && (
              <Box
                sx={{
                  position: 'absolute',
                  right: 16,
                  bottom: 16,
                  px: '14px',
                  py: '6px',
                  borderRadius: '999px',
                  bgcolor: 'rgba(51,45,39,0.72)',
                  color: 'var(--color-neutral-100)',
                  fontSize: 13,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {galIndex + 1} / {gallery.length}
              </Box>
            )}
          </Box>

          {gallery.length > 1 && (
            <Box sx={{ mt: '10px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {gallery.slice(0, 6).map((photo, i) => (
                <Box
                  key={i}
                  component="button"
                  type="button"
                  onClick={() => setGal(i)}
                  aria-label={`Ver imagen ${i + 1}`}
                  sx={{
                    p: 0,
                    cursor: 'pointer',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    bgcolor: 'transparent',
                    border: i === galIndex ? '1px solid var(--color-accent)' : '1px solid var(--color-divider)',
                    transition: 'border-color 300ms',
                    '&:hover': { borderColor: 'var(--color-accent)' },
                  }}
                >
                  <OdImage src={photo} alt="" ratio="1 / 1" radius={0} />
                </Box>
              ))}
            </Box>
          )}
        </OdReveal>

        {/* Panel de compra (pegajoso en escritorio) */}
        <Box sx={{ minWidth: 0, position: { md: 'sticky' }, top: { md: 130 }, pb: { md: 5 } }}>
          {leafGroup && (
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                px: '14px',
                py: '5px',
                borderRadius: '999px',
                border: '1px solid var(--color-divider)',
                fontSize: 13,
                color: 'var(--color-neutral-700)',
              }}
            >
              {leafGroup.name}
            </Box>
          )}

          <Box sx={{ mt: '20px', display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '14px' }}>
            <Display component="h1" size="clamp(36px, 4.4vw, 62px)" sx={{ lineHeight: 1.04 }}>
              {title}
            </Display>
            {!morphs.length && (
              <Box
                component="span"
                sx={{
                  px: '12px',
                  py: '4px',
                  borderRadius: '999px',
                  border: '1px solid var(--color-divider)',
                  fontSize: 13,
                  color: 'var(--color-neutral-600)',
                }}
              >
                Nominal
              </Box>
            )}
          </Box>

          <SciName sx={{ display: 'block', mt: '10px', fontSize: 19, color: 'var(--color-neutral-600)' }}>
            {sci}
          </SciName>

          {excerpt && (
            <Box sx={{ mt: '26px', fontSize: 15, lineHeight: 1.8, maxWidth: '48ch' }}>{excerpt}</Box>
          )}

          <Box
            component="dl"
            sx={{
              m: 0,
              mt: '30px',
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              gap: '10px 20px',
              fontSize: 14,
            }}
          >
            {leafGroup && (
              <>
                <Box component="dt" sx={{ color: 'var(--color-neutral-600)' }}>Grupo</Box>
                <Box component="dd" sx={{ m: 0 }}>{leafGroup.name}</Box>
              </>
            )}
            <Box component="dt" sx={{ color: 'var(--color-neutral-600)' }}>Disponibilidad</Box>
            <Box component="dd" sx={{ m: 0, color: soldOut ? 'var(--color-neutral-600)' : 'var(--color-accent-700)' }}>
              {soldOut ? 'Agotado' : 'Disponible'}
            </Box>
            <Box component="dt" sx={{ color: 'var(--color-neutral-600)' }}>Formato</Box>
            <Box component="dd" sx={{ m: 0 }}>
              {formatLabel
                ? species.sale_format === 'package'
                  ? `Paquete de ${species.package_size} ejemplares`
                  : species.sale_format === 'piece'
                    ? 'Por pieza (se venden de uno en uno)'
                    : 'Cepa (colonia establecida)'
                : 'Ejemplar individual'}
            </Box>
          </Box>

          {tiers.length > 0 && (
            <Box sx={{ mt: '26px' }}>
              <Box sx={{ mb: 1.5, fontSize: 13, color: 'var(--color-neutral-600)' }}>Cantidad por paquete</Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {tiers.map((tier, index) => (
                  <Box
                    key={tier.quantity}
                    component="button"
                    type="button"
                    onClick={() => setTierIndex(index)}
                    sx={{
                      px: '20px',
                      py: '10px',
                      cursor: 'pointer',
                      font: 'inherit',
                      fontSize: 14,
                      borderRadius: '999px',
                      fontVariantNumeric: 'tabular-nums',
                      transition: 'background 300ms, color 300ms, border-color 300ms',
                      ...(index === tierIndex
                        ? { bgcolor: 'var(--color-neutral-900)', color: 'var(--color-neutral-100)', border: '1px solid var(--color-neutral-900)' }
                        : { bgcolor: 'transparent', color: 'inherit', border: '1px solid var(--color-divider)', '&:hover': { borderColor: 'var(--color-accent)' } }),
                    }}
                  >
                    {tier.quantity}
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {/* «Por pieza»: sin sexar, hembras o machos, cada uno con su precio */}
          {lots.length > 1 && (
            <Box sx={{ mt: '26px' }}>
              <Box sx={{ mb: 1.5, fontSize: 13, color: 'var(--color-neutral-600)' }}>Sexo</Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {lots.map((l, index) => (
                  <Box
                    key={l.sex}
                    component="button"
                    type="button"
                    aria-pressed={lot === l}
                    onClick={() => {
                      setLotIndex(index);
                      setQty(1);
                    }}
                    sx={{
                      px: '20px',
                      py: '10px',
                      cursor: 'pointer',
                      font: 'inherit',
                      fontSize: 14,
                      borderRadius: '999px',
                      transition: 'background 300ms, color 300ms, border-color 300ms',
                      ...(lot === l
                        ? { bgcolor: 'var(--color-neutral-900)', color: 'var(--color-neutral-100)', border: '1px solid var(--color-neutral-900)' }
                        : { bgcolor: 'transparent', color: 'inherit', border: '1px solid var(--color-divider)', '&:hover': { borderColor: 'var(--color-accent)' } }),
                    }}
                  >
                    {PIECE_SEX_LABELS[l.sex] ?? l.sex}{l.stock != null && ` · ${l.stock}`}
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          <Box sx={{ mt: '30px', fontFamily: 'var(--font-heading)', fontSize: 40, fontVariantNumeric: 'tabular-nums' }}>
            {price == null ? (
              'Consultar'
            ) : (
              <>
                {!selectedTier && !lot && minPrice !== maxPrice && (
                  <Box component="span" sx={{ fontSize: 17, color: 'var(--color-neutral-600)', mr: 1 }}>Desde</Box>
                )}
                {!selectedTier && compareAt > minPrice && (
                  <Box component="span" sx={{ mr: 1.5, fontSize: 22, color: 'var(--color-neutral-500)', textDecoration: 'line-through' }}>
                    {fCurrency(compareAt)}
                  </Box>
                )}
                {fCurrency(price)} <Box component="span" sx={{ fontFamily: 'var(--font-body)', fontSize: 17, color: 'var(--color-neutral-600)' }}>MXN</Box>
              </>
            )}
          </Box>

          {/* Cantidad + agregar */}
          <Box sx={{ mt: '26px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            {!blocked && (
              <Box sx={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--color-divider)', borderRadius: '999px' }}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Quitar uno"
                  sx={{ width: 44, height: 52, border: 0, bgcolor: 'transparent', cursor: 'pointer', fontSize: 18, color: 'inherit', borderRadius: '999px 0 0 999px', '&:hover': { bgcolor: 'var(--color-neutral-200)' } }}
                >
                  –
                </Box>
                <Box component="span" sx={{ minWidth: 30, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{qty}</Box>
                <Box
                  component="button"
                  type="button"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  aria-label="Agregar uno"
                  sx={{ width: 44, height: 52, border: 0, bgcolor: 'transparent', cursor: 'pointer', fontSize: 18, color: 'inherit', borderRadius: '0 999px 999px 0', '&:hover': { bgcolor: 'var(--color-neutral-200)' } }}
                >
                  +
                </Box>
              </Box>
            )}

            <Box
              component="button"
              type="button"
              onClick={blocked ? undefined : handleAdd}
              disabled={blocked}
              className={blocked ? undefined : 'od-fxbtn'}
              data-fx
              sx={{
                flex: 1,
                minWidth: 220,
                height: 52,
                px: '32px',
                border: 0,
                borderRadius: '999px',
                cursor: blocked ? 'not-allowed' : 'pointer',
                font: 'inherit',
                fontSize: 14,
                bgcolor: blocked ? 'var(--od-disabled-bg)' : 'var(--color-neutral-900)',
                color: blocked ? 'var(--od-disabled-text)' : 'var(--color-neutral-100)',
              }}
            >
              {pausa ? 'Pedidos en pausa' : soldOut ? 'Avísame' : added ? 'Agregado' : 'Agregar a cotización'}
            </Box>
          </Box>

          <OdPauseNote sx={{ mt: '16px' }} />

          {!shippingEnabled && (
            <Box sx={{ mt: '14px', fontSize: 13, color: 'var(--color-neutral-600)' }}>
              Solo entrega en persona en CDMX — por ahora no hacemos envíos.
            </Box>
          )}

          <Box sx={{ mt: '18px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            {CONFIG.whatsapp && (
              <Link
                href={`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(whatsappText)}`}
                target="_blank"
                rel="noopener"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: 50,
                  px: '28px',
                  borderRadius: '999px',
                  border: '1px solid var(--color-divider)',
                  color: 'inherit',
                  fontSize: 14,
                  textDecoration: 'none',
                  transition: 'border-color 350ms, background 350ms',
                  '&:hover': { borderColor: 'var(--color-accent)', bgcolor: 'var(--color-accent-100)' },
                }}
              >
                Preguntar por WhatsApp
              </Link>
            )}
            <Box
              component="button"
              type="button"
              onClick={() => toggle(key)}
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 50,
                height: 50,
                borderRadius: '999px',
                cursor: 'pointer',
                bgcolor: 'transparent',
                fontSize: 17,
                border: '1px solid var(--color-divider)',
                color: isFavorite ? 'var(--color-accent-700)' : 'inherit',
                transition: 'border-color 350ms, color 350ms',
                '&:hover': { borderColor: 'var(--color-accent)', color: 'var(--color-accent-700)' },
              }}
            >
              <Iconify icon={isFavorite ? 'solar:heart-bold' : 'solar:heart-outline'} width={18} />
            </Box>
          </Box>

          {/* Bloques de confianza (texto editable en shop-info.js) */}
          <Box sx={{ mt: '34px' }}>
            {shopInfoFor(shippingEnabled).map((info, i, arr) => (
              <Box
                key={info.title}
                sx={{
                  py: '20px',
                  borderTop: '1px solid var(--color-divider)',
                  borderBottom: i === arr.length - 1 ? '1px solid var(--color-divider)' : 'none',
                }}
              >
                <Box sx={{ fontFamily: 'var(--font-heading)', fontSize: 19 }}>{info.title}</Box>
                <Box sx={{ mt: '6px', fontSize: 14, color: 'var(--color-neutral-700)' }}>{info.description}</Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Guía de cuidado: estructura sobria (datos, secciones, resumen) con los
          detalles de la marca en pequeño: kicker numerado, marca de barra con
          puntos y divisor de hojas. Sin marcos ni ilustraciones decorativas. */}
      {(careColumns.length > 0 || sections.length > 0 || taxonomy.length > 0) && (
        <Box component="section" sx={{ px: { xs: '18px', md: 'var(--od-gutter)' }, pt: { xs: 7, md: '100px' } }}>
          <OdReveal>
            <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap' }}>
              <SectionHead title="Ficha de cuidados" size="clamp(28px, 3.2vw, 44px)" />
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'flex-start', md: 'flex-end' }, gap: 1.5 }}>
                <SciName sx={{ fontSize: 18, color: 'var(--od-gris)' }}>{sci}</SciName>
                {/* La especie tiene ficha de cuidados completa (/fichas): se enlaza */}
                {guide && (
                  <Box
                    component={RouterLink}
                    href={`/fichas/${guide.slug}/`}
                    sx={{
                      px: 2.5,
                      py: 1.25,
                      fontSize: 14,
                      color: 'var(--od-tinta)',
                      textDecoration: 'none',
                      border: '1px solid var(--od-tinta)',
                      borderRadius: 'var(--od-radius-pill)',
                      transition: 'background-color 200ms ease, color 200ms ease',
                      '&:hover': { bgcolor: 'var(--od-tinta)', color: 'var(--od-papel)' },
                      '&:focus-visible': { outline: '2px solid var(--od-focus)', outlineOffset: '3px' },
                    }}
                  >
                    Ver ficha de cuidados completa →
                  </Box>
                )}
              </Box>
            </Box>

            {careColumns.length > 0 && (
              <Box
                component="dl"
                sx={{
                  m: 0,
                  mt: '32px',
                  display: 'grid',
                  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${Math.min(careColumns.length, 3)}, minmax(0, 1fr))` },
                  bgcolor: 'var(--od-papel)',
                  border: '1px solid var(--od-linea)',
                  borderRadius: 'var(--od-radius-md)',
                  boxShadow: 'var(--od-shadow-flat)',
                  overflow: 'hidden',
                }}
              >
                {careColumns.map((field) => (
                  <Box
                    key={field.label}
                    sx={{
                      p: { xs: '18px 16px', md: '24px 28px' },
                      // líneas internas: cada celda pinta su borde derecho e inferior;
                      // el contenedor recorta los que caen en la orilla
                      mr: '-1px',
                      mb: '-1px',
                      borderRight: '1px solid var(--od-linea)',
                      borderBottom: '1px solid var(--od-linea)',
                      transition: 'background-color 250ms ease',
                      '&:hover': { bgcolor: 'var(--od-crema-hueso)' },
                    }}
                  >
                    <Box component="dt" sx={{ fontSize: 13, color: 'var(--od-text-muted)' }}>
                      {field.label}
                    </Box>
                    <Box component="dd" sx={{ m: 0, mt: '10px', fontFamily: 'var(--od-font-display)', fontSize: { xs: 21, md: 26 }, lineHeight: 1.15 }}>
                      {field.value}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </OdReveal>

          {(sections.length > 0 || taxonomy.length > 0) && <LeafDivider sx={{ my: { xs: '44px', md: '60px' }, mx: 'auto', maxWidth: 520 }} />}

          {(sections.length > 0 || taxonomy.length > 0) && (
            <Box
              sx={{
                display: 'grid',
                gap: { xs: 5, md: '64px' },
                alignItems: 'start',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.5fr) minmax(280px, 0.75fr)' },
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                {sections.length > 0 ? (
                  sections.map((section, i) => (
                    <Box key={section.title} sx={{ mb: '44px', '&:last-of-type': { mb: 0 } }}>
                      <NumberedKicker>{section.kicker}</NumberedKicker>
                      <Box component="h3" sx={{ m: 0, mt: '12px', mb: '18px', fontFamily: 'var(--od-font-display)', fontWeight: 400, fontSize: { xs: 24, md: 28 }, lineHeight: 1.2 }}>
                        {section.title}
                      </Box>
                      {section.text.split('\n').filter(Boolean).map((para, idx) => (
                        <Box component="p" key={idx} sx={paraSx}>{para}</Box>
                      ))}
                    </Box>
                  ))
                ) : (
                  <Box sx={{ fontSize: 15, color: 'var(--od-gris)' }}>
                    Pronto agregaremos la descripción de esta especie. Pregúntanos por WhatsApp cualquier
                    duda sobre su cuidado.
                  </Box>
                )}

                {guide?.basics.length > 0 && (
                  <Box sx={{ mt: '44px' }}>
                    <NumberedKicker>Lo básico</NumberedKicker>
                    <Box component="ul" sx={{ m: 0, mt: '18px', p: 0, listStyle: 'none', display: 'grid', gap: 1.5, maxWidth: '68ch' }}>
                      {guide.basics.map((html) => (
                        <Box component="li" key={html} sx={{ display: 'flex', gap: 1.5, fontSize: 16, lineHeight: 1.7 }}>
                          <Box component="span" className="od-star" aria-hidden sx={{ mt: '0.5em', flexShrink: 0 }} />
                          <span dangerouslySetInnerHTML={{ __html: html }} />
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>

              <Box component="aside" sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px', position: { md: 'sticky' }, top: { md: 120 } }}>
                {taxonomy.length > 0 && (
                  <Box sx={{ p: '22px 24px', bgcolor: 'var(--od-papel)', border: '1px solid var(--od-linea)', borderRadius: 'var(--od-radius-md)', boxShadow: 'var(--od-shadow-flat)' }}>
                    <Box sx={{ fontSize: 13, color: 'var(--od-text-muted)' }}>
                      De un vistazo
                    </Box>
                    <Box component="table" sx={{ mt: '14px', width: 1, borderCollapse: 'collapse', fontSize: 14 }}>
                      <tbody>
                        {taxonomy.map((row) => (
                          <Box component="tr" key={row.label} sx={{ borderTop: '1px solid var(--od-linea)', transition: 'background-color 250ms ease', '&:hover': { bgcolor: 'var(--od-crema-hueso)' } }}>
                            <Box component="th" scope="row" sx={{ py: '11px', pr: 2, textAlign: 'left', fontWeight: 500, color: 'var(--od-gris)', width: '44%' }}>{row.label}</Box>
                            <Box component="td" sx={{ py: '11px', textAlign: 'right' }}>
                              {row.italic ? <SciName sx={{ fontSize: 16 }}>{row.value}</SciName> : row.value}
                            </Box>
                          </Box>
                        ))}
                      </tbody>
                    </Box>
                    {tags.length > 0 && (
                      <Box sx={{ mt: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {tags.map((tag) => (
                          <Box key={tag} sx={{ px: '12px', py: '5px', borderRadius: '999px', fontSize: 13, border: '1px solid var(--od-linea)' }}>
                            {tag}
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>
                )}

                {species.notes && (
                  <NoteBox icon="leaf" label="Notas del criadero" compact>
                    {species.notes}
                  </NoteBox>
                )}
              </Box>
            </Box>
          )}
        </Box>
      )}

      {/* Suele ir con */}
      {related.length > 0 && (
        <Box component="section" sx={{ px: { xs: '18px', md: 'var(--od-gutter)' }, pt: { xs: 5, md: 6 }, pb: { xs: 8, md: 12 } }}>
          <SectionHead title="Suele ir con" size="clamp(26px, 3vw, 40px)" />
          <Box sx={{ pt: '34px', display: 'grid', gap: '22px', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' } }}>
            {related.slice(0, 4).map((rel, i) => (
              <OdReveal key={rel.key} delay={i * 0.08} sx={navidad ? GIFT_SPACE : undefined}>
                <OdCatalogCard card={animalToCard(rel)} gift={i} />
              </OdReveal>
            ))}
          </Box>
        </Box>
      )}

      {/* Barra de "Añadir" fija en móvil, encima de la barra de pestañas (66px).
          En portal: dentro de <main> (isolation) el pie se pintaba encima */}
      <Portal>
      <Box
        sx={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 66,
          zIndex: 95,
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          gap: 1.75,
          px: 2,
          pt: 1.5,
          pb: 1.5,
          bgcolor: 'var(--color-bg)',
          borderTop: '1px solid var(--color-divider)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ fontSize: 13, color: 'var(--color-neutral-600)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {title}
          </Box>
          <Box sx={{ fontSize: 16, fontVariantNumeric: 'tabular-nums' }}>{price == null ? 'Consultar' : fCurrency(price)}</Box>
        </Box>
        <Box
          component="button"
          type="button"
          onClick={blocked ? undefined : handleAdd}
          disabled={blocked}
          className={blocked ? undefined : 'od-fxbtn'}
          data-fx
          sx={{
            height: 48,
            px: '26px',
            border: 0,
            cursor: blocked ? 'not-allowed' : 'pointer',
            font: 'inherit',
            fontSize: 13,
            color: blocked ? 'var(--od-disabled-text)' : 'var(--color-neutral-100)',
            bgcolor: blocked ? 'var(--od-disabled-bg)' : added ? 'var(--color-accent-700)' : 'var(--color-neutral-900)',
            transition: 'background 300ms',
          }}
        >
          {pausa ? (pausa.short ? `Volvemos el ${pausa.short}` : 'En pausa') : soldOut ? 'Avísame' : added ? 'Agregado' : 'Añadir'}
        </Box>
      </Box>
      </Portal>
    </>
  );
}
