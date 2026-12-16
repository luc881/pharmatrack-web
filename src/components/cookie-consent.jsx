'use client';

import { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------
// Aviso de cookies. La sesión (cookies necesarias) funciona siempre; las
// estadísticas de Vercel (visitas y velocidad) solo cargan si la persona
// acepta. Los dos botones pesan lo mismo: rechazar no puede costar más que
// aceptar. «Cookies» en el pie vuelve a abrir el aviso (openCookieConsent).
// ----------------------------------------------------------------------

const KEY = 'od-cookies'; // 'all' | 'essential'
const OPEN_EVENT = 'od-cookies-open';

export function openCookieConsent() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function CookieConsent() {
  // null = aún sin leer (servidor / primer render): no se muestra nada
  const [choice, setChoice] = useState(null);

  useEffect(() => {
    setChoice(localStorage.getItem(KEY) ?? 'ask');
    const reopen = () => setChoice('ask');
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  const save = (value) => {
    localStorage.setItem(KEY, value);
    setChoice(value);
  };

  const btn = (primary) => ({
    flex: 1,
    py: 1.1,
    px: 2,
    border: '1px solid var(--color-neutral-100)',
    borderRadius: 999,
    cursor: 'pointer',
    font: 'inherit',
    fontSize: 14,
    bgcolor: primary ? 'var(--color-neutral-100)' : 'transparent',
    color: primary ? 'var(--color-neutral-900)' : 'var(--color-neutral-100)',
  });

  return (
    <>
      {choice === 'all' && (
        <>
          <Analytics />
          <SpeedInsights />
        </>
      )}

      {choice === 'ask' && (
        <Box
          role="dialog"
          aria-label="Aviso de cookies"
          sx={{
            position: 'fixed',
            zIndex: 100,
            left: { xs: 12, md: 28 },
            right: { xs: 12, md: 'auto' },
            // en móvil, encima de la barra de pestañas (66px)
            bottom: { xs: 80, md: 28 },
            maxWidth: { md: 400 },
            p: 2.5,
            borderRadius: '16px',
            bgcolor: 'var(--color-neutral-900)',
            color: 'var(--color-neutral-100)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          Usamos cookies necesarias para tu sesión, carrito y favoritos. Con tu permiso, también
          estadísticas anónimas de visitas y velocidad (Vercel), sin publicidad.{' '}
          <Link component={RouterLink} href={paths.privacy} sx={{ color: 'inherit' }}>
            Aviso de privacidad
          </Link>
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            <Box component="button" type="button" onClick={() => save('essential')} sx={btn(false)}>
              Solo necesarias
            </Box>
            <Box component="button" type="button" onClick={() => save('all')} sx={btn(true)}>
              Aceptar
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
}
