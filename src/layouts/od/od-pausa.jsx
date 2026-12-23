'use client';

import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';

import { useSiteSettings } from 'src/layouts/site-settings-context';

import { gsap, prefersReducedMotion } from './od-gsap';

// ----------------------------------------------------------------------
// Pausa de pedidos (ver src/lib/orders-pause.js): franja arriba de todas las
// páginas, ventana una vez por visita y aviso en la ficha. null = abierta.
// ----------------------------------------------------------------------

// Ámbar: se ve sin leerse como error
const TONO = { bg: '#F2C14E', fg: '#1C2320', icon: '#9A6B00' };

const fecha = (iso, opts) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-MX', opts).replace(',', '');

export function usePausa() {
  const site = useSiteSettings();
  if (!site?.paused) return null;
  const iso = site.orders_resume_on;
  return {
    // «jueves 7 de enero» / «7 de enero»
    until: iso ? fecha(iso, { weekday: 'long', day: 'numeric', month: 'long' }) : null,
    short: iso ? fecha(iso, { day: 'numeric', month: 'long' }) : null,
    message: site.orders_pause_message || 'Pedidos en pausa',
  };
}

const PauseIcon = ({ size = 16 }) => (
  <Box component="svg" viewBox="0 0 16 16" aria-hidden sx={{ width: size, height: size, flexShrink: 0 }}>
    <circle cx="8" cy="8" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <rect x="5.4" y="4.8" width="1.7" height="6.4" rx=".5" fill="currentColor" />
    <rect x="8.9" y="4.8" width="1.7" height="6.4" rx=".5" fill="currentColor" />
  </Box>
);

const volvemos = (pausa) =>
  pausa.until ? `Volvemos a recibir pedidos el ${pausa.until}.` : 'Por ahora no recibimos pedidos.';

// Franja arriba de todas las páginas
export function OdPauseBanner() {
  const pausa = usePausa();
  if (!pausa) return null;

  return (
    <Box
      role="status"
      sx={{
        position: 'relative',
        zIndex: 61,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        px: { xs: '18px', md: 'var(--od-gutter)' },
        py: { xs: '11px', md: '12px' },
        bgcolor: TONO.bg,
        color: TONO.fg,
        fontSize: { xs: 13, md: 14 },
        lineHeight: 1.45,
        textAlign: 'center',
        transition: 'background-color 300ms',
      }}
    >
      <PauseIcon size={17} />
      <Box component="span">
        <Box component="strong" sx={{ fontWeight: 600 }}>
          Pedidos en pausa
        </Box>
        {pausa.until ? ` hasta el ${pausa.until}` : ''}
        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
          {' · '}
          {pausa.message}. El catálogo sigue abierto.
        </Box>
      </Box>
    </Box>
  );
}

// Ventana una vez por visita. Escritorio: abajo a la derecha (las cookies van
// a la izquierda). Celular: arriba, para no taparse con el aviso de cookies.
export function OdPausePopup() {
  const pausa = usePausa();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!pausa || sessionStorage.getItem('od-pausa-visto')) return undefined;
    const t = setTimeout(() => setOpen(true), 900);
    return () => clearTimeout(t);
  }, [pausa]);

  useEffect(() => {
    if (!open || !ref.current || prefersReducedMotion()) return;
    gsap.from(ref.current, { y: 18, autoAlpha: 0, duration: 0.6, ease: 'power3.out' });
  }, [open]);

  if (!pausa || !open) return null;

  const close = () => {
    sessionStorage.setItem('od-pausa-visto', '1');
    setOpen(false);
  };

  return (
    <Box
      onClick={close}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 101,
        display: 'flex',
        alignItems: { xs: 'center', md: 'flex-end' },
        justifyContent: { xs: 'center', md: 'flex-end' },
        p: { xs: 2, md: '28px' },
        // celular: centrada con fondo; escritorio: abajo a la derecha, sin
        // tapar la página (las cookies van a la izquierda)
        bgcolor: { xs: 'rgba(22,27,25,0.45)', md: 'transparent' },
        pointerEvents: { xs: 'auto', md: 'none' },
      }}
    >
    <Box
      ref={ref}
      role="dialog"
      aria-label="Pedidos en pausa"
      onClick={(e) => e.stopPropagation()}
      sx={{
        width: 1,
        maxWidth: { xs: 420, md: 380 },
        pointerEvents: 'auto',
        overflow: 'hidden',
        borderRadius: '16px',
        bgcolor: 'var(--color-neutral-900)',
        color: 'var(--color-neutral-100)',
        boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
        fontSize: 14,
        lineHeight: 1.6,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2.5, py: 1.25, bgcolor: TONO.bg, color: TONO.fg, fontWeight: 600 }}>
        <PauseIcon size={18} />
        Pedidos en pausa
      </Box>
      <Box sx={{ p: 2.5, pt: 2 }}>
        <Box sx={{ fontFamily: 'var(--font-heading)', fontSize: 20, lineHeight: 1.25, mb: 1 }}>{pausa.message}</Box>
        {volvemos(pausa)} Puedes ver el catálogo y guardar tus favoritos para comprarlos después.
        <Box
          component="button"
          type="button"
          onClick={close}
          sx={{ mt: 2, width: 1, py: 1.1, border: 0, borderRadius: 999, cursor: 'pointer', font: 'inherit', fontSize: 14, bgcolor: 'var(--color-neutral-100)', color: 'var(--color-neutral-900)' }}
        >
          Entendido
        </Box>
      </Box>
    </Box>
    </Box>
  );
}

// Aviso de la ficha, bajo el botón de compra
export function OdPauseNote({ sx }) {
  const pausa = usePausa();
  if (!pausa) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1.5,
        p: 2,
        borderRadius: '12px',
        border: `1px solid ${TONO.bg}`,
        borderLeft: `5px solid ${TONO.bg}`,
        bgcolor: 'var(--color-bg)',
        fontSize: 14,
        lineHeight: 1.6,
        ...sx,
      }}
    >
      <Box sx={{ color: TONO.icon, pt: '3px' }}>
        <PauseIcon size={18} />
      </Box>
      <Box>
        <Box component="strong" sx={{ display: 'block', fontWeight: 600 }}>
          {pausa.short ? `Volvemos el ${pausa.until}` : 'Pedidos en pausa'}
        </Box>
        {pausa.message}: no recibimos pedidos{pausa.short ? ' hasta ese día' : ' por ahora'}. Guárdalo en
        favoritos para encontrarlo al volver, o pregúntanos por WhatsApp.
      </Box>
    </Box>
  );
}
