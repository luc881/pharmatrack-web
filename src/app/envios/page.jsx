import Box from '@mui/material/Box';

import { OdPageHead } from 'src/layouts/od/od-ui';
import { OdReveal } from 'src/layouts/od/od-motion';
import { OdLayout } from 'src/layouts/od/od-layout';
import { getSiteSettings } from 'src/lib/public-api';

// ----------------------------------------------------------------------

// Con envíos apagados (Sitio web → Ajustes de la tienda) la página solo habla
// de la entrega en persona en CDMX.
export async function generateMetadata() {
  const { shipping_enabled: shipping } = await getSiteSettings();
  return shipping
    ? {
        title: 'Envíos y entregas',
        description: 'Cómo llega tu pedido: entrega en persona en CDMX sin costo o envío en caja térmica al resto del país.',
      }
    : { title: 'Entregas', description: 'Entregamos en persona en la CDMX, sin costo. Punto y hora se acuerdan por WhatsApp.' };
}

const PICKUP = { zone: 'CDMX', mode: 'Entrega en persona', time: '1 – 3 días', cost: 'Sin costo' };
const SHIPPING = [
  { zone: 'Resto del país', mode: 'Paquetería en caja térmica', time: '24 – 48 h', cost: '$350 MXN' },
  { zone: 'Zonas extendidas', mode: 'Servicio extendido', time: 'Según destino', cost: 'Se cotiza por WhatsApp' },
];

const PICKUP_POINTS = [
  {
    title: 'Punto y hora',
    body: 'Te escribimos por WhatsApp para acordar dónde y cuándo nos vemos en la CDMX.',
  },
  {
    title: 'Garantía',
    body: 'Si algo llega mal, mándanos fotos dentro de las primeras 24 horas y reponemos los individuos afectados sin costo.',
  },
];

const SHIPPING_POINTS = [
  {
    title: 'Días de salida',
    body: 'Solo lunes y martes, para que ningún paquete pase el fin de semana en tránsito.',
  },
  {
    title: 'Empaque',
    body: 'Vaso ventilado con sustrato húmedo y hojarasca, dentro de caja térmica con gel a temperatura ambiente.',
  },
  {
    title: 'Garantía de llegada con vida',
    body: 'Mándanos fotos dentro de las primeras 24 horas y reponemos los individuos afectados sin costo.',
  },
];

const cellSx = { px: 2, py: 1.75, borderBottom: '1px solid var(--color-divider)', fontSize: 15 };
const numSx = { ...cellSx, fontVariantNumeric: 'tabular-nums' };

export default async function Page() {
  const { shipping_enabled: shipping } = await getSiteSettings();
  const ZONES = shipping ? [PICKUP, ...SHIPPING] : [PICKUP];
  const POINTS = shipping ? SHIPPING_POINTS : PICKUP_POINTS;
  return (
    <OdLayout>
      <OdPageHead
        title="Cómo llega tu pedido"
        intro={
          shipping
            ? 'Los invertebrados viajan mal con calor y con demora. Por eso solo salen a inicio de semana y en caja térmica, o se entregan en persona el mismo día.'
            : 'Por ahora solo entregamos en persona en la CDMX: así tu pedido no pasa por calor ni demoras de paquetería.'
        }
        introWidth="60ch"
      />

      <OdReveal>
        <Box component="section" sx={{ px: { xs: '18px', md: 'var(--od-gutter)' }, pt: { xs: 5, md: 7 } }}>
          <Box sx={{ maxWidth: 1180, overflowX: 'auto' }}>
            <Box component="table" sx={{ width: '100%', minWidth: 520, borderCollapse: 'collapse', textAlign: 'left' }}>
              <Box component="thead">
                <Box component="tr">
                  {['Zona', 'Modo', 'Tiempo', 'Costo'].map((h) => (
                    <Box
                      key={h}
                      component="th"
                      scope="col"
                      sx={{
                        px: 2,
                        py: 1.25,
                        borderBottom: '1px solid var(--color-text)',
                        fontSize: 13,
                        fontWeight: 400,
                        color: 'var(--color-neutral-600)',
                      }}
                    >
                      {h}
                    </Box>
                  ))}
                </Box>
              </Box>
              <Box component="tbody">
                {ZONES.map((z) => (
                  <Box component="tr" key={z.zone}>
                    <Box component="th" scope="row" sx={{ ...cellSx, fontWeight: 500 }}>
                      {z.zone}
                    </Box>
                    <Box component="td" sx={cellSx}>
                      {z.mode}
                    </Box>
                    <Box component="td" sx={numSx}>
                      {z.time}
                    </Box>
                    <Box component="td" sx={numSx}>
                      {z.cost}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </OdReveal>

      <OdReveal>
        <Box
          component="section"
          sx={{
            px: { xs: '18px', md: 'var(--od-gutter)' },
            pt: { xs: 7, md: 8 },
            pb: { xs: 10, md: 15 },
            display: 'grid',
            gap: '40px',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
          }}
        >
          {POINTS.map((p) => (
            <Box key={p.title}>
              <Box component="h2" sx={{ m: 0, fontFamily: 'var(--font-heading)', fontWeight: 400, fontSize: 26 }}>
                {p.title}
              </Box>
              <Box sx={{ mt: 1.25, fontSize: 16, lineHeight: 1.8, color: 'var(--color-neutral-700)', textWrap: 'pretty' }}>
                {p.body}
              </Box>
            </Box>
          ))}
        </Box>
      </OdReveal>
    </OdLayout>
  );
}
