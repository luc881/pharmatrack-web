import Box from '@mui/material/Box';

// ----------------------------------------------------------------------
// Adornos navideños de «Disponibles ahora» y «Divulgación», para elegir uno de
// cada uno en /prueba-navidad; los que no queden se borran (con su imagen en
// public/3d). En el lenguaje de la marca: grabado a dos tintas, línea fina y
// piezas oficiales (isotipo y destello).
// ----------------------------------------------------------------------

const GOLD = '#d3a03f';

// Grabado dentro de la foto de la tarjeta; sobresale por arriba y por los
// lados. Medidas en % del ancho de la foto (es cuadrada).
const print = (src, ratio, sx) => (
  <Box aria-hidden sx={{ position: 'absolute', aspectRatio: ratio, pointerEvents: 'none', background: `url(/3d/${src}) center / 100% 100% no-repeat`, ...sx }} />
);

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
          <path fill="currentColor" d="M10 0 L11.9 8.1 L20 10 L11.9 11.9 L10 20 L8.1 11.9 L0 10 L8.1 8.1 Z" />
        </Box>
      )}
    </Box>
  );
}

// Copo de seis brazos a línea, como los que caen en la página
const ARM = 'M0 0V-96M0 -30L13 -38M0 -30L-13 -38M0 -48L21 -61M0 -48L-21 -61M0 -66L16 -76M0 -66L-16 -76M0 -82L8 -87M0 -82L-8 -87M0 -20L17.3 -10M0 -36L31.2 -18';
const Flake = ({ width = 1.6, sx }) => (
  <Box component="svg" viewBox="-100 -100 200 200" aria-hidden sx={{ position: 'absolute', aspectRatio: '1', overflow: 'visible', pointerEvents: 'none', fill: 'none', stroke: GOLD, strokeLinecap: 'round', ...sx }}>
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <path key={a} d={ARM} transform={`rotate(${a})`} strokeWidth={width} vectorEffect="non-scaling-stroke" />
    ))}
  </Box>
);

// los hilos salen del borde de arriba de la foto
const hanging = (items) => (
  <Box aria-hidden sx={{ position: 'absolute', inset: 0, containerType: 'inline-size', pointerEvents: 'none', filter: 'drop-shadow(0 0 3px rgba(22,27,25,0.75))' }}>
    {items.map((item) => (
      <Hang key={item.x} color="#f0c869" {...item} />
    ))}
  </Box>
);

// `first`: solo en la primera foto
export const ADORNOS = [
  { label: 'Ramo grabado', topper: print('grabado-esquina.webp', '900 / 620', { width: '84%', left: '-11%', top: '-14%' }) },
  { label: 'Esfera', topper: hanging([{ x: '19%', size: '25cqw', drop: '9cqw', ball: true }, { x: '40%', size: '11cqw', drop: '7cqw' }]) },
  { label: 'Estrellas', topper: hanging([{ x: '11%', size: '13cqw', drop: '23cqw' }, { x: '26%', size: '19cqw', drop: '7cqw' }, { x: '42%', size: '10cqw', drop: '16cqw' }]) },
  { label: 'Copo', topper: <Flake width={1.7} sx={{ width: '50%', left: '-13%', top: '-15%', transform: 'rotate(12deg)' }} /> },
  { label: 'Un gorrito', topper: print('grabado-gorro.webp', '700 / 640', { width: '40%', left: '-12%', top: '-27%', transform: 'rotate(-16deg)' }), first: true, grid: { pt: { xs: '32px', md: '60px' } } },
];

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

export const GUIRNALDAS = [
  {
    label: 'Guirnalda grabada',
    // una onda que se repite sin costura
    node: <Box aria-hidden sx={{ height: { xs: 132, md: 190 }, mb: { xs: '-50px', md: '-80px' }, position: 'relative', pointerEvents: 'none', background: 'url(/3d/grabado-guirnalda.webp) top center / auto 100% repeat-x' }} />,
  },
  { label: 'Esferas y estrellas', node: strip({ xs: 72, md: 36 }, <>{row(ROW, { xs: 'none', md: 'block' })}{row(ROW_XS, { md: 'none' })}</>) },
  {
    label: 'Copos',
    node: strip({ xs: 56, md: 0 }, (
      <Box sx={{ position: 'absolute', inset: 0, height: 340, overflow: 'hidden' }}>
        <Flake sx={{ width: { xs: 130, md: 300 }, right: { xs: -22, md: 10 }, top: { xs: -38, md: -50 }, transform: 'rotate(10deg)' }} />
        <Flake width={1.3} sx={{ width: { xs: 58, md: 84 }, right: { xs: 128, md: 336 }, top: { xs: 12, md: 4 }, transform: 'rotate(-8deg)' }} />
        <Flake width={1.1} sx={{ width: { xs: 32, md: 44 }, right: { xs: 206, md: 560 }, top: { xs: 6, md: 22 } }} />
      </Box>
    )),
  },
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
