'use client';

import { useRef, useEffect } from 'react';

import Box from '@mui/material/Box';

import { OdLights } from 'src/layouts/od/od-lights';
import { gsap, prefersReducedMotion } from 'src/layouts/od/od-gsap';
import { useOffscreenPause } from 'src/layouts/od/use-offscreen-pause';

// ----------------------------------------------------------------------
// Adornos navideños de «Disponibles ahora» (cada foto es un regalo que se abre
// al pasar el cursor) y «Divulgación», para elegir uno de cada uno en
// /prueba-navidad; los que no queden se borran. Dibujo plano y piezas
// oficiales de la marca (isotipo y destello); nada tipo foto.
// ----------------------------------------------------------------------

const GOLD = '#d3a03f';
const STAR = 'M10 0 L11.9 8.1 L20 10 L11.9 11.9 L10 20 L8.1 11.9 L0 10 L8.1 8.1 Z';

// Estrella (el destello de la marca) o esfera (el isotipo) que cuelga de un
// hilo. `x`, `size` y `drop` (largo del hilo): % del ancho del contenedor, o px
function Hang({ x, size, drop, ball, color = GOLD }) {
  return (
    <Box sx={{ position: 'absolute', top: 0, left: x, width: size, transform: 'translateX(-50%)', color }}>
      <Box sx={{ height: drop, width: '1px', mx: 'auto', bgcolor: 'currentColor' }} />
      {ball ? (
        <>
          <Box sx={{ width: '16%', height: 5, mx: 'auto', mb: '-1px', bgcolor: 'currentColor', borderRadius: '2px 2px 0 0' }} />
          <Box component="img" src="/brand/assets/logo/isotipo-oscuro.svg" alt="" sx={{ display: 'block', width: 1, aspectRatio: '1' }} />
        </>
      ) : (
        <Box component="svg" viewBox="0 0 20 20" sx={{ display: 'block', width: 1, mt: '-2px' }}>
          <path fill="currentColor" d={STAR} />
        </Box>
      )}
    </Box>
  );
}

// --- Regalos ----------------------------------------------------------

// [cinta, sombra, luz, papel, dibujo del papel]; se turnan entre las tarjetas
const WRAPS = [
  ['#a52f2c', '#6f1719', '#cd5a50', '#1f5a4e', '#d9b25f'], // cinta vino, papel musgo
  ['#d0a045', '#95691f', '#ecca7c', '#8f2a29', '#e8c987'], // cinta oro, papel vino
  ['#247465', '#123f37', '#4d9d8c', '#e3d8bf', '#a52f2c'], // cinta musgo, papel hueso
];
const wrap = (i) => WRAPS[i % WRAPS.length];

// al hover (--od-h de la tarjeta) el regalo se abre
const ease = 'transform 700ms var(--od-ease), opacity 500ms var(--od-ease)';

const HALF = {
  tail: 'M58 45 C52 58 43 69 30 81 L41 80 L46 90 C56 77 62 62 63 47 Z',
  loop: 'M59 41 C50 25 32 9 15 9 C4 9 1 20 4 32 C7 45 14 55 25 55 C38 55 50 48 59 41 Z',
  inside: 'M57 40 C46 33 31 24 19 23 C11 23 10 30 13 37 C17 45 25 48 33 47 C42 46 50 43 57 40 Z',
  shine: 'M50 29 C41 19 29 13 17 13 C11 13 8 17 8 23 C14 17 22 17 30 19 C38 21 45 25 50 29 Z',
  fold: 'M58 41 C50 40 42 41 35 44 M58 40 C51 36 44 33 37 31',
};
const Bow = ({ i, sx }) => {
  const [main, dark, light] = wrap(i);
  const half = (
    <>
      <path d={HALF.tail} fill={main} />
      <path d="M58 45 C54 55 49 63 43 70 L52 76 C58 66 62 57 63 47 Z" fill={dark} opacity="0.45" />
      <path d={HALF.loop} fill={main} />
      <path d={HALF.inside} fill={dark} />
      <path d={HALF.shine} fill={light} />
      <path d={HALF.fold} fill="none" stroke={main} strokeWidth="1.2" strokeLinecap="round" />
    </>
  );
  return (
    <Box component="svg" viewBox="0 0 124 92" sx={{ position: 'absolute', overflow: 'visible', filter: 'drop-shadow(0 2px 3px rgba(22,27,25,0.35))', transition: ease, ...sx }}>
      {half}
      <g transform="translate(124 0) scale(-1 1)">{half}</g>
      <rect x="53" y="32" width="18" height="18" rx="5.5" fill={main} />
      <path d="M58 34 C56 39 56 44 58 48 M66 34 C68 39 68 44 66 48" fill="none" stroke={dark} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M57 34.5 H67" stroke={light} strokeWidth="1.6" strokeLinecap="round" />
    </Box>
  );
};

// satén: orillas oscuras y un brillo al centro
const satin = (i, dir) => {
  const [main, dark, light] = wrap(i);
  return `linear-gradient(${dir}, ${dark} 0 5%, ${main} 5% 34%, ${light} 48%, ${main} 64% 95%, ${dark} 95%)`;
};

const layer = (children) => (
  <Box aria-hidden sx={{ position: 'absolute', inset: 0, containerType: 'inline-size', pointerEvents: 'none' }}>{children}</Box>
);

// papel con destellos en tresbolillo
const paper = (i) => {
  const [, , , bg, ink] = wrap(i);
  const star = (x, y, k) => `<path transform='translate(${x} ${y}) scale(${k})' d='${STAR}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='${bg}'/><g fill='${ink}'>${star(5, 5, 0.5)}${star(25, 25, 0.5)}</g><g fill='${ink}' opacity='.6'><circle cx='30' cy='10' r='1.1'/><circle cx='10' cy='30' r='1.1'/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const PaperTile = ({ i }) => {
  const [, , , bg, ink] = wrap(i);
  return (
    <>
      <rect width="14" height="14" fill={bg} />
      <path fill={ink} d={STAR} transform="translate(1.75 1.75) scale(0.175)" />
      <path fill={ink} d={STAR} transform="translate(8.75 8.75) scale(0.175)" />
    </>
  );
};

// 1. La foto es la caja: tapa con moño que se levanta
const lid = (i) => layer(
  <Box sx={{ position: 'absolute', left: '-2.5%', right: '-2.5%', top: '-9cqw', height: '17cqw', transformOrigin: '0 100%', transform: 'translateY(calc(var(--od-h, 0) * -7cqw)) rotate(calc(var(--od-h, 0) * -5deg))', transition: ease }}>
    <Box sx={{ position: 'absolute', inset: 0, background: `${paper(i)} 0 0 / 11cqw`, boxShadow: '0 5px 9px -2px rgba(22,27,25,0.5)', '&::after': { content: '""', position: 'absolute', inset: 0, background: 'linear-gradient(rgba(255,255,255,0.16) 0 6%, transparent 6% 88%, rgba(0,0,0,0.22))' } }} />
    <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '12cqw', ml: '-6cqw', background: satin(i, '90deg') }} />
    <Bow i={i} sx={{ width: '46cqw', left: '50%', ml: '-23cqw', bottom: '3cqw' }} />
  </Box>
);

// 2. Cintas cruzadas en la esquina, para no tapar al animal; se sueltan
const ribbons = (i) => layer(
  <>
    <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: '15cqw', width: '9cqw', background: satin(i, '90deg'), boxShadow: '0 0 5px rgba(22,27,25,0.4)', transformOrigin: '0 0', transform: 'scaleY(calc(1 - var(--od-h, 0)))', transition: ease }} />
    <Box sx={{ position: 'absolute', left: 0, right: 0, top: '13cqw', height: '9cqw', background: satin(i, '180deg'), boxShadow: '0 0 5px rgba(22,27,25,0.4)', transformOrigin: '0 0', transform: 'scaleX(calc(1 - var(--od-h, 0)))', transition: ease }} />
    <Bow i={i} sx={{ width: '46cqw', left: '-3.5cqw', top: '2cqw', transform: 'rotate(-10deg)' }} />
  </>
);

// 3. Papel roto por el centro. Orilla irregular pero siempre la misma
// (senos, sin azar: el servidor y el navegador deben dibujar lo mismo)
const tear = (r, seed) => {
  const points = Array.from({ length: 64 }, (_, n) => {
    const a = (n / 64) * 2 * Math.PI;
    const wobble = 1.5 * Math.sin(a * 5 + seed) + 1.2 * Math.sin(a * 11 + seed * 2) + (n % 2 ? 0.8 : -0.8);
    // círculo tirando a cuadrado: deja ver más foto
    const k = (r + wobble) / (Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5) ** 0.2;
    return `${(50 + k * Math.cos(a)).toFixed(2)} ${(50 + k * Math.sin(a)).toFixed(2)}`;
  });
  return `M0 0H100V100H0Z M${points.join('L')}Z`;
};
const tornPaper = (i) => layer(
  <>
    <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <Box component="svg" viewBox="0 0 100 100" sx={{ position: 'absolute', inset: 0, transform: 'scale(calc(1 + var(--od-h, 0) * 0.3))', transition: ease, filter: 'drop-shadow(0 1px 4px rgba(22,27,25,0.6))' }}>
        <defs>
          <pattern id={`papel-${i}`} width="14" height="14" patternUnits="userSpaceOnUse"><PaperTile i={i} /></pattern>
        </defs>
        <path fillRule="evenodd" fill="#f6f1e4" d={tear(41.5, i)} />
        <path fillRule="evenodd" fill={`url(#papel-${i})`} d={tear(43.5, i + 1)} />
      </Box>
    </Box>
    <Bow i={i} sx={{ width: '40cqw', left: '50%', ml: '-20cqw', top: '-11cqw' }} />
  </>
);

// 4. Cordel y etiqueta con el nopal
const twine = { position: 'absolute', background: 'repeating-linear-gradient(135deg, #a52f2c 0 3px, #f6f1e4 3px 6px)', boxShadow: '0 1px 3px rgba(22,27,25,0.6)', transition: ease };
const tag = (i) => layer(
  <>
    <Box sx={{ ...twine, top: 0, bottom: 0, left: '20cqw', width: '3px', transformOrigin: '0 0', transform: 'scaleY(calc(1 - var(--od-h, 0)))' }} />
    <Box sx={{ ...twine, left: 0, right: 0, top: '16cqw', height: '3px', transformOrigin: '0 0', transform: 'scaleX(calc(1 - var(--od-h, 0)))' }} />
    <Box sx={{ position: 'absolute', left: '20cqw', top: '16cqw', width: '22cqw', ml: '-11cqw', transformOrigin: '50% 0', transform: `rotate(calc(${i % 2 ? 9 : -9}deg + var(--od-h, 0) * ${i % 2 ? -14 : 14}deg))`, transition: ease, filter: 'drop-shadow(0 2px 4px rgba(22,27,25,0.5))' }}>
      <Box component="svg" viewBox="0 0 60 92" sx={{ display: 'block', width: 1 }}>
        <path fillRule="evenodd" fill="#efe6d2" d="M18 8 H42 L58 26 V88 Q58 91 55 91 H5 Q2 91 2 88 V26 Z M30 15 a4 4 0 1 0 .01 0 Z" />
        <path fill="none" stroke={GOLD} strokeWidth="1.2" d="M20 12 H40 L54 28 V87 H6 V28 Z" />
        <path fill="none" stroke="#a52f2c" strokeWidth="1.6" d="M30 1 C27 8 27 14 30 19 C33 14 33 8 30 1" />
        <image href="/brand/assets/logo/isotipo-oscuro.svg" x="11" y="36" width="38" height="38" />
        <path fill={GOLD} transform="translate(26 77) scale(0.4)" d={STAR} />
      </Box>
    </Box>
  </>
);

// `topper(i)`: adorno de la foto i; `grid`: aire para lo que sobresale
export const ADORNOS = [
  { label: 'Caja con tapa', topper: lid, grid: { pt: { xs: '40px', md: '72px' }, rowGap: { xs: '84px', md: '128px' } } },
  { label: 'Cinta y moño', topper: ribbons },
  { label: 'Papel abierto', topper: tornPaper, grid: { pt: { xs: '10px', md: '20px' }, rowGap: { xs: '50px', md: '76px' } } },
  { label: 'Cordel y etiqueta', topper: tag },
];

// --- Divulgación ------------------------------------------------------

// Franja sin alto propio en la orilla de arriba de la sección; en celular
// aparta `space` para no encimarse al título
const strip = (space, children) => (
  <Box aria-hidden sx={{ position: 'relative', zIndex: 1, height: space, pointerEvents: 'none' }}>{children}</Box>
);

// [x, tamaño, largo del hilo, esfera]; en escritorio los largos van a la
// derecha, donde no hay título
const ROW = [['4%', 20, 34], ['11%', 30, 58], ['19%', 18, 26], ['28%', 26, 44], ['38%', 18, 62], ['47%', 30, 30], ['56%', 20, 52], ['65%', 26, 28], ['73%', 18, 60], ['85%', 84, 92, true], ['91%', 34, 190], ['96%', 64, 46, true]];
const ROW_XS = [['7%', 16, 22], ['18%', 46, 34, true], ['32%', 22, 58], ['46%', 14, 26], ['60%', 24, 40], ['74%', 14, 66], ['88%', 46, 22, true]];
const row = (items, display) => (
  <Box sx={{ display, position: 'absolute', inset: 0 }}>
    {items.map(([x, size, drop, ball]) => (
      <Hang key={x} x={x} size={size} drop={`${drop}px`} ball={ball} />
    ))}
  </Box>
);

// Cortina de lucecitas: hilos de distinto largo, cortos sobre el título y
// largos a la derecha; unos cuantos laten.
const CURTAIN = Array.from({ length: 48 }, (_, i) => ({
  x: ((i + 0.5) / 48) * 100,
  // de 0 a 1: qué tanto cae
  fall: 0.5 + 0.28 * Math.sin(i * 2.4) + 0.22 * Math.sin(i * 5.1 + 1),
}));
function LightCurtain() {
  const ref = useRef(null);
  const tween = useRef(null);
  useOffscreenPause(ref, (hidden) => tween.current?.paused(hidden));
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const ctx = gsap.context((self) => {
      tween.current = gsap.to(self.selector('[data-glow]'), { opacity: 0.25, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: { each: 0.3, from: 'random' } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <Box ref={ref} sx={{ position: 'absolute', inset: 0 }}>
      {CURTAIN.map(({ x, fall }, i) => (
        <Box
          key={x}
          sx={{
            position: 'absolute',
            top: 0,
            left: `${x.toFixed(2)}%`,
            width: 26,
            ml: '-13px',
            // múltiplos de 22 px: ningún foco queda cortado
            height: { xs: 22 * Math.round(1 + fall * 2), md: 22 * Math.round(x < 79 ? 1 + fall * 2 : 3 + fall * 6) },
            display: { xs: i % 3 ? 'none' : 'block', md: 'block' },
            background: 'linear-gradient(#7c6a45, #7c6a45) 50% 0 / 1px 100% no-repeat',
          }}
        >
          <Box data-glow={i % 4 === 0 ? true : undefined} sx={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, #fff6d8 0 1.6px, #f3ae2b 2.4px 3.2px, rgba(246,178,52,0.42) 4px, rgba(246,178,52,0.14) 8px, transparent 11px) 0 0 / 26px 22px repeat-y' }} />
        </Box>
      ))}
    </Box>
  );
}

// Papel picado: banderitas de papel caladas, en una cuerda
const FLAGS = ['#a52f2c', '#247465', '#d0a045', '#1c2320'];
const holes = (n, y, r) => Array.from({ length: n }, (_, k) => <circle key={`${y}-${k}`} cx={((k + 0.5) * 100) / n} cy={y} r={r} />);
const CUTOUTS = [
  // copo
  <g key="c" transform="translate(50 56) scale(0.3)" fill="none" stroke="#000" strokeWidth="9" strokeLinecap="round">
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <path key={a} d="M0 0V-92M0 -34L22 -50M0 -34L-22 -50M0 -62L18 -76M0 -62L-18 -76" transform={`rotate(${a})`} />
    ))}
  </g>,
  // estrella de la marca con destellos chicos
  <g key="e">
    <path transform="translate(22 28) scale(2.8)" d={STAR} />
    {[[18, 24], [70, 24], [18, 76], [70, 76]].map(([x, y]) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(0.6)`} d={STAR} />)}
  </g>,
  // nopal con tunas
  <g key="n">
    <ellipse cx="50" cy="69" rx="12" ry="17" />
    <ellipse cx="35" cy="46" rx="8.5" ry="12.5" transform="rotate(-28 35 46)" />
    <ellipse cx="64" cy="44" rx="9" ry="13" transform="rotate(24 64 44)" />
    {[[27, 30], [37, 29], [63, 26], [74, 29], [50, 46]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}
    <path d="M26 88 H74 V91 H26 Z" />
  </g>,
];
const PapelPicado = () => (
  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: { xs: 78, md: 124 }, overflow: 'hidden', display: 'grid', gridAutoRows: 200, gridTemplateColumns: { xs: 'repeat(auto-fit, minmax(56px, 1fr))', md: 'repeat(auto-fit, minmax(92px, 1fr))' } }}>
    {Array.from({ length: 30 }, (_, i) => (
      <Box key={i} component="svg" viewBox="0 0 108 126" sx={{ width: 1, height: 'auto', alignSelf: 'start', overflow: 'visible' }}>
        <mask id={`picado-${i}`}>
          <path fill="#fff" d="M0 0 H100 V104 A8.34 8.34 0 0 1 83.3 104 A8.34 8.34 0 0 1 66.6 104 A8.34 8.34 0 0 1 50 104 A8.34 8.34 0 0 1 33.3 104 A8.34 8.34 0 0 1 16.6 104 A8.34 8.34 0 0 1 0 104 Z" />
          {holes(10, 13, 2.6)}
          {holes(6, 104, 3)}
          {CUTOUTS[i % 3]}
        </mask>
        <g transform="translate(4 5)">
          <rect width="100" height="114" fill={FLAGS[i % 4]} mask={`url(#picado-${i})`} />
        </g>
        <path d="M0 5 H108" stroke="#3a3d35" strokeWidth="1.6" />
      </Box>
    ))}
  </Box>
);

// Nochebuena plana, como lámina botánica: tres vueltas de brácteas con su nervadura
const PETAL = 'M0 0 C-15 -20 -17 -46 0 -78 C17 -46 15 -20 0 0 Z';
const VEINS = 'M0 -6 V-70 M0 -24 L-8 -36 M0 -24 L8 -36 M0 -40 L-7.5 -51 M0 -40 L7.5 -51';
const ring = (n, from, scale, fill, vein) => Array.from({ length: n }, (_, k) => (
  <g key={`${fill}${k}`} transform={`rotate(${from + (360 / n) * k}) scale(${scale * (k % 2 ? 0.92 : 1)})`}>
    <path d={PETAL} fill={fill} />
    <path d={VEINS} fill="none" stroke={vein} strokeWidth="1" strokeLinecap="round" />
  </g>
));
const Nochebuena = ({ sx }) => (
  <Box component="svg" viewBox="-100 -100 200 200" sx={{ position: 'absolute', aspectRatio: '1', overflow: 'visible', ...sx }}>
    {ring(5, 12, 1.28, '#1f5a4e', '#5e9484')}
    {ring(7, 0, 1, '#8c2525', '#c8625a')}
    {ring(6, 26, 0.74, '#a52f2c', '#d9776c')}
    {ring(5, 8, 0.46, '#bf443d', '#e59a8e')}
    {[[0, 0], [7, -3], [-6, -5], [3, 7], [-5, 5], [1, -9]].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r="3.6" fill={GOLD} stroke="#8a5f1c" strokeWidth="0.8" />
    ))}
  </Box>
);

export const GUIRNALDAS = [
  { label: 'Cortina de luces', node: strip({ xs: 56, md: 20 }, <LightCurtain />) },
  { label: 'Focos de vidrio', node: strip({ xs: 44, md: 24 }, <OdLights kind="vidrio" size={{ xs: 20, md: 30 }} sx={{ position: 'absolute', top: 0, left: 0, right: 0 }} />) },
  { label: 'Papel picado', node: strip({ xs: 64, md: 84 }, <PapelPicado />) },
  {
    label: 'Nochebuenas',
    node: strip({ xs: 40, md: 0 }, (
      <Box sx={{ position: 'absolute', inset: 0, height: 340, overflow: 'hidden' }}>
        <Nochebuena sx={{ width: { xs: 70, md: 120 }, right: { xs: 92, md: 250 }, top: { xs: -18, md: -22 }, transform: 'rotate(20deg)' }} />
        <Nochebuena sx={{ width: { xs: 52, md: 92 }, right: { xs: -16, md: -14 }, top: { xs: 70, md: 152 }, transform: 'rotate(-30deg)' }} />
        <Nochebuena sx={{ width: { xs: 124, md: 250 }, right: { xs: -20, md: -16 }, top: { xs: -38, md: -52 } }} />
      </Box>
    )),
  },
  { label: 'Esferas y estrellas', node: strip({ xs: 72, md: 36 }, <>{row(ROW, { xs: 'none', md: 'block' })}{row(ROW_XS, { md: 'none' })}</>) },
];

// Selector flotante, solo en la página de prueba
function Row({ title, options, value, onChange }) {
  return (
    <Box role="group" aria-label={title} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Box sx={{ width: { xs: 74, md: 100 }, flexShrink: 0, pl: 1, fontSize: { xs: 12, md: 13 }, opacity: 0.7 }}>{title}</Box>
      {options.map((o, i) => (
        <Box key={o.label} component="button" type="button" title={o.label} aria-label={`${title}: ${o.label}`} aria-pressed={i === value} onClick={() => onChange(i)} sx={{ px: 1.5, minWidth: 44, minHeight: { xs: 40, md: 36 }, border: 0, borderRadius: '10px', cursor: 'pointer', font: 'inherit', fontSize: 14, bgcolor: i === value ? 'var(--od-papel)' : 'transparent', color: i === value ? 'var(--od-tinta)' : 'var(--od-papel)' }}>
          {i + 1}
          <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>. {o.label}</Box>
        </Box>
      ))}
    </Box>
  );
}

export function NavidadPicker({ adorno, setAdorno, guirnalda, setGuirnalda }) {
  return (
    <Box sx={{ position: 'fixed', zIndex: 1200, left: '50%', bottom: { xs: 78, md: 20 }, transform: 'translateX(-50%)', p: 0.75, width: 'max-content', maxWidth: 'calc(100vw - 24px)', borderRadius: '14px', bgcolor: 'var(--od-noche)', color: 'var(--od-papel)', boxShadow: '0 6px 24px rgba(0,0,0,0.35)' }}>
      <Row title="Disponibles" options={ADORNOS} value={adorno} onChange={setAdorno} />
      <Row title="Divulgación" options={GUIRNALDAS} value={guirnalda} onChange={setGuirnalda} />
    </Box>
  );
}
