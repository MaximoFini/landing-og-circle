// Fuente de verdad del catálogo de eventos de la landing (design.md § Catálogo).
// Se replica como tipos en sistema-og-circle; un evento o propiedad fuera de
// este catálogo no compila.
import type { OrigenCta } from '../site';

export type Seccion =
  | 'hero'
  | 'triage'
  | 'problema'
  | 'pilares'
  | 'calculadora'
  | 'partners'
  | 'nosotros'
  | 'no_es_para_vos'
  | 'precios'
  | 'faq'
  | 'footer';

export type PerfilTriage = 'nunca_importe' | 'me_fue_mal' | 'quiero_escalar';

export type UbicacionWhatsapp = 'flotante' | 'no_es_para_vos' | 'footer' | 'faq_pregunta';

export type EventosLanding = {
  seccion_vista: { seccion: Seccion };
  cta_registro_click: { origen: OrigenCta };
  triage_elegido: { perfil: PerfilTriage };
  whatsapp_click: { ubicacion: UbicacionWhatsapp };
  faq_abierta: { pregunta_id: string };
  demo_abierta: { disparador: 'nav' | 'boton' };
  demo_cerrada: { segundos: number };
  demo_cta_click: Record<string, never>;
  problema_paso: { paso: number };
  problema_ver_todo: Record<string, never>;
  problema_cta_click: Record<string, never>;
};
