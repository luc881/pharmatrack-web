import Box from '@mui/material/Box';

import { getSiteSettings } from 'src/lib/public-api';
import { CloseCursor } from 'src/layouts/components/close-cursor';

import { OdHeader } from './od-header';
import { OdFooter } from './od-footer';
import { OdTopbar } from './od-topbar';
import { OdCursor } from './od-cursor';
import { OdTabBar } from './od-tab-bar';
import { OdGarland } from './od-navidad';
import { OdSideArt } from './od-contours';
import { OdDivider3d } from './od-divider-3d';
import { OdScrollSeal } from './od-scroll-seal';
import { OdPausePopup, OdPauseBanner } from './od-pausa';

// ----------------------------------------------------------------------
// Shell del rediseño editorial. Envuelve cada pantalla nueva con la barra
// flotante y el pie (que incluye la suscripción). La barra es fija, así que el
// contenido empieza pegado arriba (el hero a pantalla completa queda debajo).
// `overflowX: clip` (no `hidden`) evita el scroll horizontal SIN romper
// position: sticky de las barras laterales interiores.
// ----------------------------------------------------------------------

// La barra flotante siempre aparece al hacer scroll, y el tope lo da el
// masthead (home) o la barra estática OdTopbar (interiores).
// `divider3d` muestra el divisor 3D (mesa de frascos) antes del pie; se apaga
// en flujos utilitarios como el carrito.
// `buyBar`: la ficha pone su barra de "Añadir" encima de la de pestañas (móvil);
// reserva abajo el alto de las dos.
// `sideArt` es el ancho del contenido de la página: en pantallas ≥1920px lo
// que sobra a los lados lleva curvas de nivel animadas. `false` lo apaga (el
// home tiene sus notas al margen; el catálogo, las suyas).
// `lights`: ajustes de las luces de diciembre bajo la barra (ver OdGarland);
// `space: 0` donde la página abre con banda oscura, que ya trae aire.
export async function OdLayout({ children, homeMasthead = false, divider3d = true, buyBar = false, sideArt = 1840, lights }) {
  // Server component: pide la media aqui en vez de que cada pagina la herede.
  // El fetch se deduplica dentro del render y ya trae revalidate de 60 s.
  const { media, ticker } = await getSiteSettings();

  return (
    <Box sx={{ bgcolor: 'var(--color-bg)', color: 'var(--color-text)', overflowX: 'clip', pb: { xs: buyBar ? '140px' : '66px', md: 0 } }}>
      {/* La barra flotante arranca oculta y aparece al bajar en todas las vistas.
          El pb del contenedor reserva 66px abajo en móvil por la barra de pestañas. */}
      <OdPauseBanner />
      <OdHeader revealOnScroll />
      {!homeMasthead && <OdTopbar />}
      {!homeMasthead && <OdGarland size={{ xs: 11, md: 15 }} space={26} {...lights} />}
      <Box component="main" sx={{ position: 'relative', isolation: 'isolate' }}>
        {!homeMasthead && sideArt && <OdSideArt contentWidth={sideArt} />}
        {children}
      </Box>
      {!homeMasthead && divider3d && <OdDivider3d media={media} ticker={ticker} />}
      <OdGarland />
      <OdFooter />
      <OdTabBar />
      <OdPausePopup />
      <OdScrollSeal />
      <CloseCursor />
      <OdCursor />
    </Box>
  );
}
