'use client';

import { useBoolean } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { SearchDialog } from 'src/layouts/components/search-dialog';
import { useNavCategories } from 'src/layouts/nav-categories-context';
import { AccountButton } from 'src/layouts/components/account-button';

import { siteNav } from './od-nav';
import { OdMegaMenu } from './od-mega-menu';
import { useSiteSettings } from '../site-settings-context';

// ----------------------------------------------------------------------
// Barra de enlaces de la portada (solo en el home), en crema y encima del
// video (portada estilo Aldena, paso 5b del rediseño; el wordmark gigante vive
// en la portada misma). Es estática: al hacer scroll se va y aparece la barra
// flotante (ver revealOnScroll en OdHeader).
// ----------------------------------------------------------------------

// Mismas rutas que la barra interior (sin Contacto: es el botón de la
// derecha) + el ancla a las preguntas del home. Las `secondary` solo caben
// en pantallas anchas; antes todo se partía en dos renglones.
const navFor = (shippingEnabled) => [
  ...siteNav(shippingEnabled).filter((l) => l.href !== paths.contact),
  { label: 'Preguntas', href: '#preguntas', anchor: true, secondary: true },
];

const navLinkSx = {
  color: 'inherit',
  fontSize: 15,
  textDecoration: 'none',
  transition: 'color 300ms',
  '&:hover': { opacity: 0.7 },
};

export function OdMasthead() {
  const NAV = navFor(useSiteSettings()?.shipping_enabled !== false);
  const menu = useBoolean();
  const search = useBoolean();
  const categories = useNavCategories();
  return (
    <>
    <Box component="header" sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 3, px: { xs: '18px', md: 'var(--od-gutter)' }, pt: '18px', color: 'var(--od-papel)' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: { xs: 1.5, md: 3 }, flexWrap: 'nowrap' }}>
        {/* móvil: ☰ (el mismo menú de las demás páginas) en vez de la tira de
            enlaces que había que deslizar y nadie encontraba */}
        <Box
          component="button"
          type="button"
          onClick={menu.onTrue}
          aria-label="Abrir menú"
          sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', justifyContent: 'center', gap: '5px', width: 44, height: 44, p: '0 12px', border: 0, bgcolor: 'transparent', color: 'inherit', cursor: 'pointer' }}
        >
          <Box sx={{ height: '1.5px', bgcolor: 'currentColor' }} />
          <Box sx={{ height: '1.5px', bgcolor: 'currentColor' }} />
          <Box sx={{ height: '1.5px', bgcolor: 'currentColor' }} />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, gap: { xs: 2.5, md: '34px' } }}>
          <Box
            component={RouterLink}
            href={paths.root}
            aria-label="Opuntia Den — inicio"
            // móvil: el sello al centro
            sx={{ display: 'inline-flex', width: { xs: 40, md: 34 }, height: { xs: 40, md: 34 }, flexShrink: 0, position: { xs: 'absolute', md: 'static' }, left: '50%', transform: { xs: 'translateX(-50%)', md: 'none' } }}
          >
            {/* Isotipo de marca: BRAND.md lo pide para espacios menores a 64 px */}
            <Box component="img" src="/brand/assets/logo/isotipo-oscuro.svg" alt="" sx={{ width: 1, height: 1 }} />
          </Box>
          {/* Enlaces solo en escritorio (en móvil van en el ☰) */}
          <Box
            component="nav"
            sx={{
              display: { xs: 'none', md: 'flex' },
              gap: { xs: 2, md: '14px', lg: '26px', xl: '30px' },
              flexWrap: 'nowrap',
              minWidth: 0,
              overflowX: { xs: 'auto', md: 'visible' },
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
              '& a': { whiteSpace: 'nowrap' },
              maskImage: { xs: 'linear-gradient(to right, #000 calc(100% - 24px), transparent)', md: 'none' },
              WebkitMaskImage: { xs: 'linear-gradient(to right, #000 calc(100% - 24px), transparent)', md: 'none' },
            }}
          >
            {NAV.map((l) => {
              // en movil todo cabe deslizando; en escritorio las secundarias
              // desde lg (medido: a 900px ya no caben, a 1200 sobran 300px)
              const sx = { ...navLinkSx, display: l.secondary ? { xs: 'inline', md: 'none', lg: 'inline' } : 'inline' };
              return l.anchor ? (
                <Link key={l.label} href={l.href} sx={sx}>
                  {l.label}
                </Link>
              ) : (
                <Link key={l.label} component={RouterLink} href={l.href} sx={sx}>
                  {l.label}
                </Link>
              );
            })}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <Link
            component={RouterLink}
            href={paths.contact}
            sx={{ display: { xs: 'none', sm: 'inline-flex' }, alignItems: 'center', gap: 2, color: 'inherit', fontSize: 15, textDecoration: 'none', '&:hover': { opacity: 0.7 } }}
          >
            Contacto
            <Box component="span" sx={{ flexShrink: 0, display: 'inline-grid', placeItems: 'center', width: 30, height: 30, border: '1px solid currentColor', borderRadius: '4px' }}>
              →
            </Box>
          </Link>

          {/* La portada no lleva la barra estatica, asi que sin esto la cuenta
              no tiene ningun acceso en movil. */}
          <AccountButton sx={{ color: 'inherit', ml: { xs: 0, sm: 1.5 }, minHeight: { xs: 44, md: 'auto' } }} />
        </Box>
      </Box>

    </Box>
    <OdMegaMenu
      open={menu.value}
      onClose={menu.onFalse}
      onSearch={() => {
        menu.onFalse();
        search.onTrue();
      }}
      categories={categories}
    />
    <SearchDialog open={search.value} onClose={search.onFalse} />
    </>
  );
}
