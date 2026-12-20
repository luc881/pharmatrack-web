// ----------------------------------------------------------------------
// Temporada navideña: todo diciembre, en hora de la Ciudad de México. La
// evalúa el layout raíz, que se regenera solo cada 30 s: entra y sale sin
// tocar nada. Variable NAVIDAD (opcional, pide redeploy): `on` la enciende
// fuera de fecha, `off` la apaga.
// ----------------------------------------------------------------------

export function isNavidad(date = new Date(), override = process.env.NAVIDAD) {
  if (override === 'on') return true;
  if (override === 'off') return false;
  return date.toLocaleDateString('en-US', { timeZone: 'America/Mexico_City', month: 'numeric' }) === '12';
}
