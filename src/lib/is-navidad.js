// ----------------------------------------------------------------------
// Temporada navideña: del 1 de diciembre al 10 de enero (pasado Reyes), en hora
// de la Ciudad de México. La evalúa el layout raíz, que se regenera solo cada 30 s: entra y sale sin
// tocar nada. Variable NAVIDAD (opcional, pide redeploy): `on` la enciende
// fuera de fecha, `off` la apaga.
// ----------------------------------------------------------------------

export function isNavidad(date = new Date(), override = process.env.NAVIDAD) {
  if (override === 'on') return true;
  if (override === 'off') return false;
  // en-CA da AAAA-MM-DD
  const day = date.toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' }).slice(5);
  return day >= '12-01' || day <= '01-10';
}
