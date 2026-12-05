// Fuente unica: la usan FaqList.tsx (render visible) y page.tsx (FAQPage
// JSON-LD) para que el schema nunca quede desincronizado del contenido.
// `pregunta_id`: slug estable para el evento `faq_abierta` — no cambiarlo
// una vez publicado, o el admin pierde el historial de esa pregunta.
export const FAQS = [
  {
    pregunta_id: 'suscripcion_mensual',
    q: '¿Es una suscripción mensual?',
    a: 'No. Es un pago único que te otorga acceso de por vida a OG Circle y las herramientas, incluyendo todas las actualizaciones futuras de los módulos.'
  },
  {
    pregunta_id: 'fuera_de_argentina',
    q: '¿Sirve si estoy fuera de Argentina?',
    a: 'La estructura aduanera, las calculadoras de impuestos locales y los depósitos de retiro están diseñados específicamente para importadores que residen y comercializan dentro de Argentina.'
  },
  {
    pregunta_id: 'que_incluye_pago_unico',
    q: '¿Qué incluye el pago único de $225.000?',
    a: 'Todo OG Circle en un solo pago: las formaciones en importaciones courier y marítimas y en e-commerce + ADS, la calculadora de costos (10.502 NCM y 33.025 posiciones SIM) y el sistema estratégico de ventas. Además, la red de profesionales y especialistas, los agentes de compras, la logística internacional aérea y marítima, los depósitos para almacenar tus cargas, el cross-border financiero para pagar a China por SWIFT, la comunidad con sus actualizaciones, soporte 24/7 y una clase grupal semanal.'
  },
  {
    pregunta_id: 'experiencia_previa',
    q: '¿Necesito experiencia previa en comercio exterior para entender los cursos?',
    a: 'No. El contenido está pensado desde cero, sin dar por sabido ningún término ni proceso previo de importación.'
  }
];
