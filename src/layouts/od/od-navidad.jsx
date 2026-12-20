'use client';

import Box from '@mui/material/Box';

import { OdLights } from './od-lights';
import { useSiteSettings } from '../site-settings-context';

// ----------------------------------------------------------------------
// Temporada navideña (diciembre, ver src/lib/is-navidad.js): lo que se reparte
// por todo el sitio. Las luces van en OdLayout, la nieve en el layout raíz
// (od-snow.jsx) y los regalos en OdCatalogCard. Dibujo plano y piezas de la
// marca; nada tipo foto.
// ----------------------------------------------------------------------

export const useNavidad = () => !!useSiteSettings()?.navidad;

// Serie de luces que cuelga del borde de arriba de lo que sigue. `space`: alto
// que aparta para no encimarse con el contenido.
export function OdGarland({ space = 0, ...lights }) {
  if (!useNavidad()) return null;
  return (
    <Box sx={{ position: 'relative', zIndex: 2, height: space, pointerEvents: 'none' }}>
      <OdLights wire="#3c5246" {...lights} sx={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
    </Box>
  );
}

// --- Regalos ----------------------------------------------------------

const STAR = 'M10 0 L11.9 8.1 L20 10 L11.9 11.9 L10 20 L8.1 11.9 L0 10 L8.1 8.1 Z';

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
const satin = (i) => {
  const [main, dark, light] = wrap(i);
  return `linear-gradient(90deg, ${dark} 0 5%, ${main} 5% 34%, ${light} 48%, ${main} 64% 95%, ${dark} 95%)`;
};

// papel con destellos en tresbolillo
const paper = (i) => {
  const [, , , bg, ink] = wrap(i);
  const star = (x, y, k) => `<path transform='translate(${x} ${y}) scale(${k})' d='${STAR}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='${bg}'/><g fill='${ink}'>${star(5, 5, 0.5)}${star(25, 25, 0.5)}</g><g fill='${ink}' opacity='.6'><circle cx='30' cy='10' r='1.1'/><circle cx='10' cy='30' r='1.1'/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

// La foto es la caja y esto su tapa con moño, que se levanta al hover. Sobresale
// ~26 % del ancho de la foto: la cuadrícula aparta GIFT_SPACE en cada tarjeta.
// `i` reparte los colores.
export const GIFT_SPACE = { pt: '26%' };
export const GiftLid = ({ i }) => (
  <Box aria-hidden sx={{ position: 'absolute', inset: 0, containerType: 'inline-size', pointerEvents: 'none' }}>
    <Box sx={{ position: 'absolute', left: '-2.5%', right: '-2.5%', top: '-9cqw', height: '17cqw', transformOrigin: '0 100%', transform: 'translateY(calc(var(--od-h, 0) * -7cqw)) rotate(calc(var(--od-h, 0) * -5deg))', transition: ease }}>
      <Box sx={{ position: 'absolute', inset: 0, background: `${paper(i)} 0 0 / 11cqw`, boxShadow: '0 5px 9px -2px rgba(22,27,25,0.5)', '&::after': { content: '""', position: 'absolute', inset: 0, background: 'linear-gradient(rgba(255,255,255,0.16) 0 6%, transparent 6% 88%, rgba(0,0,0,0.22))' } }} />
      <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '12cqw', ml: '-6cqw', background: satin(i) }} />
      <Bow i={i} sx={{ width: '46cqw', left: '50%', ml: '-23cqw', bottom: '3cqw' }} />
    </Box>
  </Box>
);
