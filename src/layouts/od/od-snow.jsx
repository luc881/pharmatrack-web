'use client';

import { useRef, useEffect } from 'react';

import Box from '@mui/material/Box';

import { usePathname } from 'src/routes/hooks';

import { useNavidad } from './od-navidad';
import { gsap, prefersReducedMotion } from './od-gsap';

// ----------------------------------------------------------------------
// Nieve de temporada (diciembre): copos de seis brazos que giran y caen lento
// sobre toda la ventana. Va una vez, en el layout raíz, para que no se corte al
// cambiar de página. Un solo canvas, no elementos sueltos; con «reducir
// movimiento» no sale. Dorados: el blanco no se ve sobre el fondo hueso.
// ----------------------------------------------------------------------

const COLOR = '211,160,63';
// donde se lee largo o se llenan datos no cae nieve
const CALM = /^\/(carrito|cuenta|mis-pedidos|rastreo|privacidad|terminos|(articulos|fichas)\/[^/]+)/;

const rand = gsap.utils.random;

// Seis brazos con ramitas. `twigs`: [distancia al centro, largo] de cada par;
// `ring`: hexágono al centro. Tres dibujos para que no salgan todos iguales.
const SHAPES = [
  { twigs: [[0.5, 0.26], [0.74, 0.2]], ring: 0 },
  { twigs: [[0.62, 0.3]], ring: 0.26 },
  { twigs: [[0.36, 0.2], [0.56, 0.24], [0.78, 0.16]], ring: 0 },
];
const PX = 72;

function flakeSprite({ twigs, ring }) {
  const canvas = document.createElement('canvas');
  canvas.width = PX;
  canvas.height = PX;
  const c = canvas.getContext('2d');
  const r = PX / 2 - 4;
  c.translate(PX / 2, PX / 2);
  c.strokeStyle = `rgb(${COLOR})`;
  c.lineWidth = 3.4;
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < 6; i += 1) {
    c.moveTo(0, 0);
    c.lineTo(r, 0);
    twigs.forEach(([at, len]) => {
      [1, -1].forEach((side) => {
        c.moveTo(r * at, 0);
        c.lineTo(r * (at + len * 0.6), r * len * side);
      });
    });
    if (ring) {
      c.moveTo(r * ring, 0);
      c.lineTo(r * ring * 0.5, r * ring * 0.866);
    }
    c.rotate(Math.PI / 3);
  }
  c.stroke();
  return canvas;
}

// `depth` 0-1: lo cercano es más grande, rápido y visible
const newFlake = () => {
  const depth = Math.random() ** 2;
  return { x: Math.random(), y: Math.random(), size: 10 + depth * 16, speed: 16 + depth * 30, sway: rand(6, 20), phase: rand(0, 6.28), spin: rand(-0.4, 0.4), shape: Math.floor(Math.random() * SHAPES.length), alpha: 0.5 + depth * 0.45 };
};

export function OdSnow() {
  const navidad = useNavidad();
  const calm = CALM.test(usePathname());
  return navidad && !calm ? <Snow /> : null;
}

function Snow() {
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');

    // cada dibujo se hace una vez y se estampa en todos los copos
    const sprites = SHAPES.map(flakeSprite);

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
      const count = w < 900 ? 26 : 60;
      if (flakes.length !== count) flakes = Array.from({ length: count }, newFlake);
    });
    resize.observe(canvas);

    const draw = (time, delta) => {
      if (!w) return;
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        f.y += (f.speed * Math.min(delta, 50)) / 1000 / h;
        if (f.y > 1.02) {
          f.y = -0.02;
          f.x = Math.random();
        }
        ctx.globalAlpha = f.alpha;
        ctx.save();
        ctx.translate(f.x * w + Math.sin(time * 0.5 + f.phase) * f.sway, f.y * h);
        ctx.rotate(f.phase + time * f.spin);
        ctx.drawImage(sprites[f.shape], -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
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
      // 100lvh: en celular no cambia de tamaño al esconderse la barra del navegador
      sx={{ position: 'fixed', zIndex: 5, top: 0, left: 0, width: 1, height: '100lvh', pointerEvents: 'none' }}
    />
  );
}
