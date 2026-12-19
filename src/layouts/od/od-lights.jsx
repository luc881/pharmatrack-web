'use client';

import { useRef, useEffect } from 'react';

import Box from '@mui/material/Box';

import { gsap, prefersReducedMotion } from './od-gsap';
import { useOffscreenPause } from './use-offscreen-pause';

// ----------------------------------------------------------------------
// Serie de foquitos colgada de lado a lado (temporada navideña). Al aparecer
// se encienden uno por uno y luego unos cuantos laten despacio. Cada onda del
// cordón es una celda; las que no caben en el ancho quedan ocultas.
// ----------------------------------------------------------------------

const SWAGS = 12;
// posición de cada foco sobre la onda: x en %, y sobre la parábola
const SAG = 20;
const BULBS = [10, 30, 50, 70, 90].map((x) => ({ x, y: 4 * SAG * (x / 100) * (1 - x / 100) }));

export function OdLights({ wire = 'rgba(246,245,241,0.45)', sx }) {
  const ref = useRef(null);
  const tl = useRef(null);
  useOffscreenPause(ref, (hidden) => tl.current?.paused(hidden));

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context((self) => {
      // solo los focos de las ondas que caben
      const lit = self.selector('[data-lit]').filter((el) => el.getBoundingClientRect().top - ref.current.getBoundingClientRect().top < 60);
      tl.current = gsap
        .timeline({ delay: 1.2 })
        .from(lit, { opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.05 })
        .to(lit.filter((_, i) => i % 3 === 0), { opacity: 0.35, duration: 1.8, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: { each: 0.4, from: 'random' } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <Box
      ref={ref}
      aria-hidden
      data-lights
      sx={{
        height: 56,
        overflow: 'hidden',
        pointerEvents: 'none',
        display: 'grid',
        gridAutoRows: '80px',
        gridTemplateColumns: { xs: 'repeat(auto-fit, minmax(150px, 1fr))', md: 'repeat(auto-fit, minmax(230px, 1fr))' },
        ...sx,
      }}
    >
      {Array.from({ length: SWAGS }, (_, s) => (
        <Box key={s} sx={{ position: 'relative' }}>
          <Box component="svg" viewBox="0 0 100 24" preserveAspectRatio="none" sx={{ position: 'absolute', top: 0, left: 0, width: 1, height: 24, overflow: 'visible' }}>
            <path d={`M0 1 Q50 ${2 * SAG + 1} 100 1`} fill="none" stroke={wire} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </Box>
          {BULBS.map((b) => (
            <Box
              key={b.x}
              sx={{
                position: 'absolute',
                left: `${b.x}%`,
                top: b.y,
                width: 7,
                height: 12,
                ml: '-3.5px',
                borderRadius: '2px 2px 50% 50%',
                // casquillo arriba, foco apagado abajo
                background: 'linear-gradient(#2c3530 0 4px, #8a6a35 4px)',
              }}
            >
              <Box data-lit sx={{ position: 'absolute', inset: '4px 0 0', borderRadius: '1px 1px 50% 50%', bgcolor: '#ffdf9a', boxShadow: '0 0 6px 2px rgba(255,200,95,0.75), 0 2px 18px 6px rgba(240,170,60,0.4)' }} />
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}
