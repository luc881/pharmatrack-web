import Box from '@mui/material/Box';

// ----------------------------------------------------------------------
// Adornos navideños de «Disponibles ahora» y «Divulgación», para elegir uno de
// cada uno en /prueba-navidad; los que no queden se borran (con su imagen en
// public/3d). Las ramas y el gorro se renderizaron en Blender; las
// estilizadas son SVG.
// ----------------------------------------------------------------------

const shadow = 'drop-shadow(0 3px 4px rgba(22,27,25,0.35))';

// Adorno dentro de la foto de la tarjeta; sobresale por arriba y por los lados.
// Medidas en % del ancho de la foto (es cuadrada).
const topper = (src, ratio, sx) => (
  <Box aria-hidden sx={{ position: 'absolute', aspectRatio: ratio, pointerEvents: 'none', background: `url(/3d/${src}) center / 100% 100% no-repeat`, filter: shadow, ...sx }} />
);

const gorro = topper('gorro.webp', '700 / 600', { width: '40%', left: '-12%', top: '-25%', transform: 'rotate(-16deg)' });

// `first`: solo en la primera foto
export const ADORNOS = [
  { label: 'Ramo en la esquina', topper: topper('pino-esquina.webp', '900 / 620', { width: '84%', left: '-11%', top: '-14%' }) },
  { label: 'Rama a lo ancho', topper: topper('pino-ancho.webp', '1000 / 300', { width: '112%', left: '-6%', top: '-17%' }) },
  { label: 'Estilizada', topper: topper('estilo-esquina.svg', '345 / 235', { width: '84%', left: '-11%', top: '-13%', filter: 'drop-shadow(0 1px 2px rgba(22,27,25,0.45))' }) },
  { label: 'Un gorrito', topper: gorro, first: true, grid: { pt: { xs: '32px', md: '60px' } } },
  { label: 'Gorrito en todas', topper: gorro, grid: { pt: { xs: '32px', md: '60px' }, rowGap: { xs: '62px', md: '92px' } } },
];

// Guirnalda de lado a lado: una onda que se repite sin costura
const garland = (src, height, overlap) => (
  <Box aria-hidden sx={{ height, mb: overlap, position: 'relative', pointerEvents: 'none', background: `url(/3d/${src}) top center / auto 100% repeat-x` }} />
);

export const GUIRNALDAS = [
  { label: 'Guirnalda', node: garland('pino-guirnalda.webp', { xs: 132, md: 190 }, { xs: '-50px', md: '-80px' }) },
  {
    label: 'Ramo en la esquina',
    // sale de la esquina de arriba a la derecha de la sección
    node: (
      <Box aria-hidden sx={{ position: 'relative', zIndex: 1, height: 0, pointerEvents: 'none' }}>
        <Box sx={{ position: 'absolute', top: { xs: -34, md: -90 }, right: { xs: -26, md: -50 }, width: { xs: 230, md: 'clamp(420px, 38vw, 640px)' }, aspectRatio: '900 / 620', transform: 'scaleX(-1)', background: 'url(/3d/pino-esquina.webp) center / 100% 100%', filter: shadow }} />
      </Box>
    ),
  },
  { label: 'Estilizada', node: garland('estilo-guirnalda.svg', { xs: 80, md: 112 }, { xs: '-24px', md: '-36px' }) },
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
