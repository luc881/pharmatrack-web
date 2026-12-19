import Home from 'src/app/page';
import { OdSnow } from 'src/layouts/od/od-snow';

// ----------------------------------------------------------------------
// Prueba del inicio navideño; se borra cuando se decida.
//   /prueba-navidad               nieve solo en la portada
//   /prueba-navidad?nieve=pagina  nieve en toda la página (solo escritorio)
// ----------------------------------------------------------------------

export const metadata = { title: 'Prueba navidad', robots: { index: false, follow: false } };

export default async function Page({ searchParams }) {
  const wholePage = (await searchParams).nieve === 'pagina';

  return (
    <>
      <Home festive={wholePage ? 'pagina' : 'portada'} />
      {wholePage && <OdSnow page color="211,160,63" sx={{ display: { xs: 'none', md: 'block' } }} />}
    </>
  );
}
