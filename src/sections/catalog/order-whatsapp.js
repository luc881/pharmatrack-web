import { fCurrency } from 'src/utils/format-number';

import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------
// Enlace de WhatsApp con el resumen de un pedido ya guardado. Solo abre el
// WhatsApp del cliente con el texto escrito: el sitio no manda nada, así que
// reenviarlo no abre ningún camino de spam.
// ----------------------------------------------------------------------

export function orderWhatsAppUrl(order) {
  const lines = order.items.map((item) => {
    const qty = item.unit ? `${Number(item.quantity)} ${item.unit} de` : `${Number(item.quantity)}×`;
    return `• ${qty} ${item.title}${item.detail ? ` (${item.detail})` : ''} — ${fCurrency(item.subtotal)}`;
  });
  const text = `Hola, hice el pedido ${order.code ?? `#${order.id}`} en la página:\n\n${lines.join('\n')}\n\nTotal estimado: ${fCurrency(order.total)}`;
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
}
