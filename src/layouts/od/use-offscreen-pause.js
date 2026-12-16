'use client';

import { useRef, useEffect } from 'react';

// ----------------------------------------------------------------------
// Lo que se anima sin fin (cintas, estrellas, videos, GSAP en bucle) seguía
// trabajando fuera de pantalla y tenía al celular ocupado todo el tiempo.
// Este hook marca el elemento con data-offscreen mientras no se ve (global.css
// pausa ahí las animaciones CSS) y avisa onChange(hidden) para pausar un video
// o un tween de GSAP.
// ----------------------------------------------------------------------

export function useOffscreenPause(ref, onChange) {
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      const hidden = !entry.isIntersecting;
      el.toggleAttribute('data-offscreen', hidden);
      callback.current?.(hidden);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}
