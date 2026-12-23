// ----------------------------------------------------------------------
// Pausa de pedidos (Ajustes de la tienda): `orders_paused` y, opcional,
// `orders_resume_on` (AAAA-MM-DD). Ese día, a las 00:00 de la Ciudad de México,
// los pedidos vuelven solos. Lo evalúa el layout raíz (se regenera cada 30 s).
// ----------------------------------------------------------------------

export function ordersPaused(site, date = new Date()) {
  if (!site?.orders_paused) return false;
  // en-CA da AAAA-MM-DD
  const today = date.toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
  return !site.orders_resume_on || today < site.orders_resume_on;
}
