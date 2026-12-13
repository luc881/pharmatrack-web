'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { FOTOS_AUTORES } from 'src/lib/fotos-ambiente';

import { openCookieConsent } from 'src/components/cookie-consent';

import { useSiteSettings } from '../site-settings-context';
import { SealFace, scrollToTop, sealHoverSx } from './od-scroll-seal';

// ----------------------------------------------------------------------
// Pie del rediseño (global): fondo terracota oscuro, navegación en tipografía
// grande, datos de la tienda, redes, barra inferior con reloj vivo y el
// wordmark "OPUNTIA" a sangre. La suscripción vive ahora en la sección
// "Novedades" del home, no aquí.
// ----------------------------------------------------------------------

const WA = `https://wa.me/${CONFIG.whatsapp}`;
const EMAIL = 'opuntiaden@gmail.com';

const NAV = [
  { label: 'Catálogo', href: paths.catalog },
  { label: 'Ejemplares', href: paths.catalogCategory('isopodos') },
  { label: 'El criadero', href: paths.breeding },
  { label: 'Divulgación', href: paths.articles },
  { label: 'Preguntas', href: `${paths.root}#preguntas`, hash: true },
];

const REDES = [
  { label: 'Instagram ↗', href: CONFIG.instagram, external: true },
  { label: 'WhatsApp ↗', href: WA, external: true },
  { label: 'Cómo llegar ↗', href: paths.contact },
];

const navBd = '1px solid rgba(238,236,230,0.14)';
const legalSx = { color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '3px', '&:hover': { color: 'var(--color-neutral-200)' } };

function useClock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function OdFooter() {
  const now = useClock();
  const shipping = useSiteSettings()?.shipping_enabled !== false;
  const clock = now ? now.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', second: '2-digit' }) : '';
  const today = now ? now.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <Box component="footer" data-dark="1" sx={{ bgcolor: 'var(--color-accent-900)', color: 'var(--color-neutral-200)', px: { xs: '18px', md: 'var(--od-gutter)' }, pt: { xs: '48px', md: '74px' }, overflow: 'hidden' }}>
      <Box sx={{ display: 'grid', gap: { xs: 5, md: '56px' }, alignItems: 'start', gridTemplateColumns: { xs: '1fr', md: 'minmax(320px, 1.5fr) minmax(240px, 1fr) minmax(160px, 0.6fr)' } }}>
        {/* Navegación */}
        <Box>
          <Box sx={{ mb: { xs: 3, md: '34px' }, display: 'flex', alignItems: 'center', gap: 1.25, fontSize: 15, color: 'var(--color-neutral-300)' }}>
            <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'var(--color-neutral-500)' }} />
            Navegación
          </Box>
          {NAV.map((l) => (
            <Link
              key={l.label}
              {...(l.hash ? { href: l.href } : { component: RouterLink, href: l.href })}
              sx={{ display: 'block', py: 1.5, borderBottom: navBd, fontFamily: 'var(--font-heading)', fontSize: { xs: 30, md: 46 }, lineHeight: 1.12, color: 'var(--color-neutral-100)', textDecoration: 'none', transition: 'color 300ms, padding-left 400ms var(--od-ease)', '&:hover': { color: 'var(--color-accent-300)', pl: '14px' } }}
            >
              {l.label}
            </Link>
          ))}
        </Box>

        {/* Datos de la tienda */}
        <Box>
          <Box sx={{ mb: { xs: 2.5, md: '26px' }, fontSize: 15, color: 'var(--color-neutral-300)' }}>Datos de la tienda</Box>
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, px: 1.875, py: 1, borderRadius: '999px', bgcolor: 'rgba(238,236,230,0.08)', fontSize: 13, color: 'var(--color-neutral-200)' }}>
            <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'var(--color-accent-400)' }} />
            Apartados abiertos
          </Box>
          <Box sx={{ mt: 3, mb: 2.25 }}>
            <Link href={`mailto:${EMAIL}`} sx={{ fontSize: 15, color: 'var(--color-neutral-100)', borderBottom: '1px solid rgba(238,236,230,0.4)', pb: '2px', textDecoration: 'none', '&:hover': { color: 'var(--color-accent-300)' } }}>
              {EMAIL}
            </Link>
          </Box>
          <Box sx={{ mb: 2.25, fontSize: 14, lineHeight: 1.65, color: 'var(--color-neutral-400)' }}>
            Entrega en persona
            <br />
            Ciudad de México y área metropolitana
            <br />
            {CONFIG.phoneLabel} · {CONFIG.phone}
          </Box>
          <Box sx={{ fontSize: 14, lineHeight: 1.65, color: 'var(--color-neutral-400)' }}>
            Lun a vie 11–19 h · Sáb 11–15 h
            <br />
            {shipping ? 'Envíos coordinados por WhatsApp' : 'Entregas en persona en CDMX'}
          </Box>
        </Box>

        {/* Redes */}
        <Box>
          <Box sx={{ mb: { xs: 2.5, md: '26px' }, fontSize: 15, color: 'var(--color-neutral-300)' }}>Redes</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, fontSize: 17 }}>
            {REDES.map((r) => (
              <Link
                key={r.label}
                {...(r.external ? { href: r.href, target: '_blank', rel: 'noopener' } : { component: RouterLink, href: r.href })}
                sx={{ color: 'var(--color-neutral-100)', textDecoration: 'none', transition: 'color 300ms', '&:hover': { color: 'var(--color-accent-300)' } }}
              >
                {r.label}
              </Link>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Barra inferior */}
      <Box sx={{ mt: { xs: 6, md: '76px' }, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, fontSize: 14, color: 'var(--color-neutral-400)' }}>
        <Box>
          <Box>Ciudad de México {clock}</Box>
          <Box sx={{ '&::first-letter': { textTransform: 'uppercase' } }}>{today}</Box>
        </Box>
        <Box>
          <Box>
            <Link href={paths.root} sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'var(--color-neutral-200)' } }}>
              Volver arriba ↑
            </Link>
          </Box>
          <Box>Camadas nuevas cada mes</Box>
        </Box>
        <Box sx={{ textAlign: { sm: 'right' } }}>
          <Box>©{new Date().getFullYear()} Opuntia Den</Box>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', justifyContent: { sm: 'flex-end' } }}>
            <Link component={RouterLink} href={paths.privacy} sx={legalSx}>Aviso de privacidad</Link>
            <Link component={RouterLink} href={paths.terms} sx={legalSx}>Términos</Link>
            <Link component="button" type="button" onClick={openCookieConsent} sx={{ ...legalSx, font: 'inherit' }}>Cookies</Link>
          </Box>
        </Box>
      </Box>
      <Box sx={{ mt: 2, fontSize: 14, color: 'var(--color-neutral-400)' }}>
        Fotos de ambiente: {FOTOS_AUTORES.join(', ')} · vía Unsplash
      </Box>

      {/* Wordmark a sangre */}
      <Box sx={{ mt: { xs: 4, md: '40px' }, pb: 3, textAlign: 'center' }}>
        {/* Sello claro y grande: es donde "aterriza" el sello flotante de la
            esquina (que se oculta al llegar aquí) y hace lo mismo que él:
            al pasar el cursor se vuelve flecha y sube al inicio. */}
        <Box
          component="button"
          type="button"
          data-seal-dock
          onClick={scrollToTop}
          aria-label="Opuntia Den, criadero en CDMX — volver arriba"
          sx={{
            position: 'relative',
            display: 'block',
            mx: 'auto',
            mb: { xs: 3, md: 4 },
            width: { xs: 150, md: 210, xl: 260 },
            height: { xs: 150, md: 210, xl: 260 },
            p: 0,
            border: 0,
            borderRadius: '50%',
            bgcolor: 'transparent',
            cursor: 'pointer',
            ...sealHoverSx,
          }}
        >
          <SealFace light arrowSx={{ width: { xs: 40, md: 52 }, height: { xs: 40, md: 52 } }} />
        </Box>
        <Box sx={{ mb: 0.75, fontFamily: 'var(--font-body)', fontSize: 22, color: 'var(--color-neutral-300)' }}>Criadero de invertebrados</Box>
        <Box sx={{ fontFamily: 'var(--font-heading)', fontWeight: 400, fontSize: 'min(15.5vw, 224px)', lineHeight: 1.02, letterSpacing: '0.01em', textTransform: 'uppercase', color: 'var(--color-neutral-100)' }}>Opuntia</Box>
      </Box>
    </Box>
  );
}
