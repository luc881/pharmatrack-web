'use client';

import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

// ----------------------------------------------------------------------
// Portada de carga del sitio público: el sello grande dentro de un anillo de
// rayitas (como el del propio sello) que se va llenando en un tiempo fijo, con
// un punto tuna en la punta. Al terminar, la capa se desvanece y el sello
// crece un poco, como si la página saliera de él.
//
//  - Todo es CSS con duraciones fijas: aunque el JS tarde o falle, la capa se
//    llena y se va sola (el HTML llega del servidor con ella encima). El JS
//    solo la apura cuando la página ya está lista (MIN_MS / HURRY).
//  - El JS solo evita que se repita: una vez por sesión, y se desmonta al
//    terminar la animación de salida.
//  - Con "reducir movimiento" el anillo se sigue llenando (informa), pero sin
//    escalas ni giros.
// ----------------------------------------------------------------------

const KEY = 'splash-shown';
const FILL_MS = 2400; // lo que tarda en llenarse el anillo
const EXIT_MS = 700; // desvanecido final
// Si la página queda lista antes, todo corre HURRY veces más rápido (pero no
// antes de MIN_MS, para que el anillo se alcance a ver): ya no hace esperar de
// más a quien tiene buena señal, y en la lenta dura lo mismo que antes.
const MIN_MS = 1000;
const HURRY = 3;

// 2πr con r = 46 (viewBox de 100)
const C = 2 * Math.PI * 46;
const EASE = 'cubic-bezier(0.45, 0, 0.2, 1)';
// 120 rayitas exactas alrededor del círculo (sin costura donde cierra)
const STEP = C / 120;
const TICKS = `${(STEP * 0.26).toFixed(3)} ${(STEP * 0.74).toFixed(3)}`;

const fill = keyframes`
  from { stroke-dashoffset: ${C}; }
  to { stroke-dashoffset: 0; }
`;
const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;
const enter = keyframes`
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
`;
const leave = keyframes`
  to { opacity: 0; visibility: hidden; }
`;
const grow = keyframes`
  to { transform: scale(1.06); }
`;
const show = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export function SiteSplash() {
  const [skip, setSkip] = useState(false);
  const [gone, setGone] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (sessionStorage.getItem(KEY)) {
      setSkip(true);
      return undefined;
    }
    sessionStorage.setItem(KEY, '1');

    // «Lista» = letras cargadas, la página cargada (el video de la portada
    // retrasa el load hasta su primer cuadro) y la foto de respaldo del video
    let cancelled = false;
    const loaded = new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    });
    const poster = document.querySelector('[data-hero-video]')?.poster;
    const posterReady =
      poster &&
      new Promise((resolve) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = resolve;
        img.src = poster;
      });
    // MIN_MS desde que se abrió la página (la capa ya estaba desde el HTML),
    // no desde que llegó el JS
    const min = new Promise((resolve) => setTimeout(resolve, MIN_MS - performance.now()));
    Promise.all([document.fonts?.ready, loaded, posterReady, min]).then(() => {
      if (cancelled || !ref.current) return;
      ref.current.getAnimations({ subtree: true }).forEach((a) => {
        a.playbackRate = HURRY;
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (skip || gone) return null;

  return (
    <Box
      ref={ref}
      aria-hidden
      onAnimationEnd={(e) => {
        // solo la animación de salida de la propia capa, no las de sus hijos
        if (e.target === e.currentTarget) setGone(true);
      }}
      sx={{
        inset: 0,
        zIndex: 9998,
        position: 'fixed',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'var(--od-crema)',
        animation: `${leave} ${EXIT_MS}ms ease-out ${FILL_MS + 150}ms forwards`,
      }}
    >
      <Box sx={{ display: 'grid', justifyItems: 'center', gap: { xs: '22px', md: '28px' } }}>
        <Box
          sx={{
            position: 'relative',
            width: { xs: 240, md: 320 },
            aspectRatio: '1',
            animation: `${enter} 600ms ${EASE} both, ${grow} ${EXIT_MS}ms ease-in ${FILL_MS + 150}ms forwards`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          {/* Anillo: rayitas claras de fondo + las mismas en tinta, descubiertas
              por una máscara que avanza en sentido horario desde arriba */}
          <Box component="svg" viewBox="0 0 100 100" sx={{ position: 'absolute', inset: 0, width: 1, height: 1, overflow: 'visible' }}>
            <defs>
              <mask id="od-splash-progress">
                <Box
                  component="circle"
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="8"
                  transform="rotate(-90 50 50)"
                  strokeDasharray={C}
                  sx={{ strokeDashoffset: C, animation: `${fill} ${FILL_MS}ms ${EASE} 200ms forwards` }}
                />
              </mask>
            </defs>
            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--od-linea)" strokeWidth="3.2" strokeDasharray={TICKS} />
            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--od-tinta)" strokeWidth="3.2" strokeDasharray={TICKS} mask="url(#od-splash-progress)" />
            <circle cx="50" cy="50" r="49.4" fill="none" stroke="var(--od-tinta)" strokeWidth="0.6" opacity="0.35" />
            {/* Punto tuna en la punta del avance: gira con la misma curva */}
            <Box
              component="g"
              sx={{
                transformOrigin: '50px 50px',
                transformBox: 'view-box',
                animation: `${spin} ${FILL_MS}ms ${EASE} 200ms both`,
              }}
            >
              <circle cx="50" cy="4" r="1.9" fill="var(--od-tuna)" />
            </Box>
          </Box>

          {/* Sello al centro */}
          <Box
            component="img"
            src="/brand/assets/logo/sello-claro.svg"
            alt=""
            sx={{ position: 'absolute', inset: '10%', width: '80%', height: '80%' }}
          />
        </Box>

        <Box sx={{ textAlign: 'center', animation: `${show} 600ms ease 400ms both` }}>
          <Box
            sx={{
              fontSize: 13,
              color: 'var(--od-gris)',
            }}
          >
            Observar · criar · compartir
          </Box>
          <Box
            sx={{
              mt: 1,
              fontFamily: 'var(--od-font-display)',
              fontSize: 20,
              color: 'var(--od-tinta)',
            }}
          >
            Historia natural
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
