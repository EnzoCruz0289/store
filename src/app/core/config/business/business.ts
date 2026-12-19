/** Datos del negocio. Edítalos UNA vez y se actualizan en todas las páginas legales. */
export const BUSINESS = {
  name: '[NOMBRE DE TU TIENDA]',
  legalName: '[TU NOMBRE COMPLETO O RAZÓN SOCIAL]',
  taxId: '[TU CÉDULA O NIT]',
  email: '[TU CORREO DE CONTACTO]',
  city: '[TU CIUDAD], Colombia',
  deliveryTime: '[PLAZO DE ENTREGA, por ejemplo: 2 a 5 días hábiles según la ciudad]',
  lastUpdate: '18 de diciembre de 2026',
} as const;

/** Plazos legales. Verifícalos con un abogado antes de publicar (ver paso 19). */
export const LEGAL = {
  retractoBusinessDays: 5,
  refundCalendarDays: 15,
} as const;