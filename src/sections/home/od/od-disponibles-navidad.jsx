import Box from '@mui/material/Box';

import { OdBulb } from 'src/layouts/od/od-lights';

// ----------------------------------------------------------------------
// Adornos navideños de «Disponibles ahora», para elegir uno en
// /prueba-navidad; los que no queden se borran (con su .webp en public/3d).
// `topper`: va dentro de la foto y sobresale por arriba. `outer`: va fuera de
// la tarjeta, para lo que sigue de una tarjeta a otra.
// ----------------------------------------------------------------------

// `edge`: a qué altura de la imagen (0-1) queda el borde de la foto
const pieza = (name, ratio, edge, flipOdd) =>
  function Topper({ i }) {
    return (
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: '-2%',
          width: '104%',
          aspectRatio: `${ratio}`,
          top: 0,
          transform: `translateY(${-edge * 100}%)${flipOdd && i % 2 ? ' scaleX(-1)' : ''}`,
          pointerEvents: 'none',
          background: `url(/3d/adorno-${name}.webp) center / 100% 100% no-repeat`,
          filter: 'drop-shadow(0 3px 4px rgba(22,27,25,0.35))',
        }}
      />
    );
  };

// Cordón entre tarjetas (ocupa la foto y medio hueco a cada lado) con focos y
// dos pinzas de madera que «cuelgan» la foto
const SAG = 26;
const TOP = -34;
const cordY = (x) => TOP + SAG * 4 * (x / 100) * (1 - x / 100);

function Cordon({ i }) {
  return (
    <Box aria-hidden sx={{ position: 'absolute', zIndex: 2, top: 0, left: { xs: '-7px', md: '-14px' }, right: { xs: '-7px', md: '-14px' }, height: 0, pointerEvents: 'none' }}>
      <Box component="svg" viewBox="0 0 100 30" preserveAspectRatio="none" sx={{ position: 'absolute', top: TOP, left: 0, width: 1, height: 30, overflow: 'visible' }}>
        <path d={`M0 0 Q50 ${2 * SAG} 100 0`} fill="none" stroke="#24352c" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </Box>
      {[8, 50, 92].map((x, j) => (
        <OdBulb key={x} color={i * 3 + j} size={{ xs: 13, md: 18 }} tilt={[6, 0, -6][j]} sx={{ left: `${x}%`, top: cordY(x) }} />
      ))}
      {[28, 72].map((x) => (
        <Box key={x} sx={{ position: 'absolute', left: `${x}%`, top: cordY(x) - 7, width: { xs: 7, md: 9 }, height: { xs: 26, md: 32 }, transform: `translateX(-50%) rotate(${x < 50 ? 4 : -4}deg)`, borderRadius: '2px 2px 3px 3px', background: 'linear-gradient(90deg, #b98a52, #e2b983 45%, #a87942)', boxShadow: '0 2px 4px rgba(22,27,25,0.4)', '&::after': { content: '""', position: 'absolute', left: -1, right: -1, top: '38%', height: 3, bgcolor: '#8d949a', borderRadius: '2px' } }} />
      ))}
    </Box>
  );
}

export const ADORNOS = [
  { label: 'Rama de pino', Topper: pieza('pino', 800 / 260, 0.4, true) },
  { label: 'Fotos colgadas', Outer: Cordon, grid: { pt: '34px', gap: { xs: '66px 14px', md: '84px 28px' } } },
  { label: 'Nieve y hielo', Topper: pieza('nieve', 800 / 240, 0.27, true) },
  { label: 'Listón y moño', Topper: pieza('mono', 800 / 300, 0.4) },
];

// Selector flotante, solo en la página de prueba
export function AdornoPicker({ value, onChange }) {
  return (
    <Box role="group" aria-label="Opciones para «Disponibles ahora»" sx={{ position: 'fixed', zIndex: 1200, left: '50%', bottom: { xs: 78, md: 20 }, transform: 'translateX(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 0.5, p: 0.75, width: 'max-content', maxWidth: 'calc(100vw - 24px)', borderRadius: '14px', bgcolor: 'var(--od-noche)', boxShadow: '0 6px 24px rgba(0,0,0,0.35)' }}>
      {ADORNOS.map((a, i) => (
        <Box key={a.label} component="button" type="button" aria-pressed={i === value} onClick={() => onChange(i)} sx={{ px: 1.5, minHeight: 40, border: 0, borderRadius: '10px', cursor: 'pointer', font: 'inherit', fontSize: 14, bgcolor: i === value ? 'var(--od-papel)' : 'transparent', color: i === value ? 'var(--od-tinta)' : 'var(--od-papel)' }}>
          {i + 1}. {a.label}
        </Box>
      ))}
    </Box>
  );
}
