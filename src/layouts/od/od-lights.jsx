'use client';

import { useRef, useEffect } from 'react';

import Box from '@mui/material/Box';

import { gsap, prefersReducedMotion } from './od-gsap';
import { useOffscreenPause } from './use-offscreen-pause';

// ----------------------------------------------------------------------
// Serie de focos navideños de colores (C9: forma de flama, facetados, con
// casquillo) colgada de lado a lado. Al verse por primera vez se encienden uno
// por uno y luego unos cuantos laten despacio. Cada onda del cordón es una
// celda; las que no caben en el ancho quedan ocultas.
// ----------------------------------------------------------------------

// [orilla, cuerpo, centro encendido, resplandor r,g,b]
const COLORS = [
  ['#8f1414', '#e2312b', '#ffc9a8', '255,70,50'], // rojo
  ['#0d5c2c', '#22a850', '#d4ffc9', '60,215,110'], // verde
  ['#a66200', '#f5ad1d', '#fff3c0', '255,185,50'], // ámbar
  ['#10388f', '#2c6be0', '#cfe6ff', '70,140,255'], // azul
  ['#8c1259', '#e0409a', '#ffd3ec', '255,90,175'], // rosa
];

const bulbSvg = ([edge, body, core]) => {
  const shape = 'M8.5 12 C3 18 2.5 27 12 41 C21.5 27 21 18 15.5 12 Z';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 42"><defs><radialGradient id="g" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${core}"/><stop offset=".38" stop-color="${body}"/><stop offset="1" stop-color="${edge}"/></radialGradient><clipPath id="c"><path d="${shape}"/></clipPath></defs><path d="${shape}" fill="url(#g)"/><g clip-path="url(#c)" fill="none" stroke="#fff" stroke-width=".5" opacity=".35"><path d="M0 14 20 34M4 10 24 30M-2 20 16 38M24 14 4 34M20 10 0 30M26 20 8 38"/></g><path d="M7.3 18.5C6 22 6.4 25 7.6 28" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".65"/><rect x="7" y="2" width="10" height="11" rx="1.6" fill="#24352c"/><path d="M7 5.2h10M7 8h10M7 10.8h10" stroke="#51675a" stroke-width=".9"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
// Foco de vidrio redondo, ámbar, con su filamento a la vista
const GLASS = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 42"><defs><radialGradient id="g" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#f9c65a"/><stop offset="1" stop-color="#d98e1f"/></radialGradient></defs><path d="M9 11C9 15 1.5 17 1.5 27a10.5 10.5 0 0 0 21 0C22.500 17 15 15 15 11Z" fill="url(#g)" stroke="#a8690f" stroke-width=".7"/><path d="M10.500 12V22L8 29l2-5 2 6 2-6 2 5-2.500-7V12" fill="none" stroke="#a04a08" stroke-width=".9" stroke-linejoin="round"/><path d="M5 23.500C4.300 27 5 30.500 7 33" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><rect x="7.500" y="1" width="9" height="10.500" rx="1.6" fill="#24352c"/><path d="M7.500 4.200h9M7.500 7h9M7.500 9.800h9" stroke="#51675a" stroke-width=".9"/></svg>')}")`;
const KINDS = {
  c9: { images: COLORS.map(bulbSvg), glows: COLORS.map((c) => c[3]) },
  vidrio: { images: [GLASS], glows: ['250,180,50'] },
};

const SWAGS = 12;
const SAG = 20;
const MAX_HEIGHT = 84; // cordón + foco más grande + resplandor
// posición de cada foco sobre la onda (x en %, y sobre la parábola) y su giro
const BULBS = [10, 30, 50, 70, 90].map((x, i) => ({ x, y: 4 * SAG * (x / 100) * (1 - x / 100), tilt: [7, -5, 3, -6, 5][i] }));

// Un foco (va con position: absolute; `sx` dice de dónde cuelga). `color`:
// número cualquiera, se reparte entre los cinco colores.
function OdBulb({ kind, color, size, tilt = 0, sx }) {
  const { images, glows } = KINDS[kind];
  const c = color % images.length;
  const image = { backgroundImage: images[c], backgroundSize: '100% 100%' };
  return (
    <Box sx={{ position: 'absolute', width: size, aspectRatio: '24 / 42', transform: `translateX(-50%) rotate(${tilt}deg)`, transformOrigin: '50% 0', ...sx }}>
      {/* apagado */}
      <Box sx={{ ...image, position: 'absolute', inset: 0, filter: 'brightness(0.5) saturate(0.8)' }} />
      {/* encendido: resplandor + foco */}
      <Box data-lit sx={{ position: 'absolute', inset: 0 }}>
        <Box sx={{ position: 'absolute', left: '-110%', right: '-110%', top: '-5%', bottom: '-45%', background: `radial-gradient(closest-side, rgba(${glows[c]},0.6), rgba(${glows[c]},0.18) 55%, transparent)` }} />
        <Box sx={{ ...image, position: 'absolute', inset: 0 }} />
      </Box>
    </Box>
  );
}

// `size`: ancho del foco en px (el alto es 1.75 veces); `kind`: ver KINDS
export function OdLights({ kind = 'c9', size = { xs: 15, md: 20 }, wire = '#24352c', sx }) {
  const ref = useRef(null);
  const tl = useRef(null);
  useOffscreenPause(ref, (hidden) => tl.current?.paused(hidden));

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context((self) => {
      // solo los focos de las ondas que caben
      const top = ref.current.getBoundingClientRect().top;
      const lit = self.selector('[data-lit]').filter((el) => el.getBoundingClientRect().top - top < MAX_HEIGHT);
      tl.current = gsap
        .timeline({ delay: 0.8, paused: true })
        .from(lit, { opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.05 })
        .to(lit.filter((_, i) => i % 3 === 0), { opacity: 0.25, duration: 1.8, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: { each: 0.4, from: 'random' } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <Box
      ref={ref}
      aria-hidden
      data-lights
      sx={{
        height: MAX_HEIGHT,
        overflow: 'hidden',
        pointerEvents: 'none',
        display: 'grid',
        gridAutoRows: `${MAX_HEIGHT + 20}px`,
        gridTemplateColumns: { xs: 'repeat(auto-fit, minmax(170px, 1fr))', md: 'repeat(auto-fit, minmax(270px, 1fr))' },
        ...sx,
      }}
    >
      {Array.from({ length: SWAGS }, (_, s) => (
        <Box key={s} sx={{ position: 'relative' }}>
          <Box component="svg" viewBox="0 0 100 24" preserveAspectRatio="none" sx={{ position: 'absolute', top: 0, left: 0, width: 1, height: 24, overflow: 'visible' }}>
            <path d={`M0 1 Q50 ${2 * SAG + 1} 100 1`} fill="none" stroke={wire} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </Box>
          {BULBS.map((b, i) => (
            <OdBulb key={b.x} kind={kind} color={s * BULBS.length + i} size={size} tilt={b.tilt} sx={{ left: `${b.x}%`, top: b.y }} />
          ))}
        </Box>
      ))}
    </Box>
  );
}
