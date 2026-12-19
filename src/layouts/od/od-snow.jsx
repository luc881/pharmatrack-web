'use client';

import { useRef, useEffect } from 'react';

import Box from '@mui/material/Box';

import { gsap, prefersReducedMotion } from './od-gsap';
import { useOffscreenPause } from './use-offscreen-pause';

// ----------------------------------------------------------------------
// Nieve de temporada: copos suaves (puntos difuminados) que caen lento sobre
// el contenedor, que debe ser position: relative. Un solo canvas, no elementos
// sueltos; se detiene fuera de pantalla y con «reducir movimiento» no sale.
// `page`: cubre toda la ventana en vez del contenedor. En «difference» el copo
// blanco se ve gris sobre el fondo hueso y claro sobre las bandas oscuras.
// ----------------------------------------------------------------------

const rand = gsap.utils.random;

// `depth` 0-1: lo cercano es más grande, rápido y visible
const newFlake = () => {
  const depth = Math.random() ** 2;
  return { x: Math.random(), y: Math.random(), size: 3 + depth * 8, speed: 16 + depth * 30, sway: rand(6, 20), phase: rand(0, 6.28), alpha: 0.35 + depth * 0.5 };
};

export function OdSnow({ page = false, sx }) {
  const ref = useRef(null);
  const visible = useRef(false);
  useOffscreenPause(ref, (hidden) => {
    visible.current = !hidden;
  });

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');

    // un copo dibujado una vez y estampado en todos
    const sprite = document.createElement('canvas');
    sprite.width = 32;
    sprite.height = 32;
    const s = sprite.getContext('2d');
    const glow = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, '#fff');
    glow.addColorStop(0.35, 'rgba(255,255,255,0.8)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    s.fillStyle = glow;
    s.fillRect(0, 0, 32, 32);

    let w = 0;
    let h = 0;
    let flakes = [];
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // celular ~35 copos, escritorio ~90
      const count = w < 900 ? 35 : 90;
      if (flakes.length !== count) flakes = Array.from({ length: count }, newFlake);
    });
    resize.observe(canvas);

    const draw = (time, delta) => {
      if (!visible.current || !w) return;
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        f.y += (f.speed * Math.min(delta, 50)) / 1000 / h;
        if (f.y > 1.02) {
          f.y = -0.02;
          f.x = Math.random();
        }
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprite, f.x * w + Math.sin(time * 0.5 + f.phase) * f.sway, f.y * h, f.size, f.size);
      });
    };
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      resize.disconnect();
    };
  }, []);

  return (
    <Box
      ref={ref}
      component="canvas"
      aria-hidden
      data-snow
      sx={{
        position: 'absolute',
        inset: 0,
        width: 1,
        height: 1,
        pointerEvents: 'none',
        ...(page && { position: 'fixed', zIndex: 5, opacity: 0.55, mixBlendMode: 'difference' }),
        ...sx,
      }}
    />
  );
}
