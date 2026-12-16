import { Order, PAYMENT_METHOD_LABELS, formatOrderNumber } from '../models/order';

const MAX_ENCODED_LENGTH = 1800;

const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

function compose(order: Order, visibleItems: number): string {
  const shown = order.items.slice(0, visibleItems);
  const hidden = order.items.length - shown.length;
  const number = formatOrderNumber(order.id);

  const lines: string[] = [
    `Hola, quiero confirmar mi pedido *${number}*.`,
    '',
    '*Productos*',
    ...shown.map(
      (item) =>
        `• ${item.productName} × ${item.quantity} — ${money.format(item.unitPrice * item.quantity)}`,
    ),
  ];

  if (hidden > 0) {
    lines.push(`… y ${hidden} producto(s) más (detalle en el pedido ${number}).`);
  }

  lines.push(
    '',
    `*Total: ${money.format(order.total)}*`,
    '',
    '*Datos de envío*',
    `Nombre: ${order.customerName}`,
    `Celular: ${order.phone}`,
    `Dirección: ${order.address}`,
    `Ciudad: ${order.city}`,
  );

  if (order.notes) {
    lines.push(`Observaciones: ${order.notes}`);
  }
  lines.push(`Pago: ${PAYMENT_METHOD_LABELS[order.paymentMethod]}`);

  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, order: Order): string | null {
  if (!/^\d{10,15}$/.test(phone)) {
    return null;
  }

  let visible = order.items.length;
  let text = compose(order, visible);
  while (encodeURIComponent(text).length > MAX_ENCODED_LENGTH && visible > 1) {
    visible--;
    text = compose(order, visible);
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  
}
export function buildCustomerWhatsAppUrl(order: Order): string | null {
  if (!/^3\d{9}$/.test(order.phone)) {
    return null;
  }
  const text = `Hola ${order.customerName}, te escribimos de MiTienda por tu pedido ${formatOrderNumber(order.id)}.`;
  return `https://wa.me/57${order.phone}?text=${encodeURIComponent(text)}`;
}