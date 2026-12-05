import type { EventosLanding } from './catalogo';

/**
 * `track()` nunca tira error hacia afuera: adblockers, falta de red o que
 * todavía no cargó PostHog son casos normales, no fallas. Mientras no hay
 * instancia cargada, los eventos se encolan en memoria y se vacían cuando
 * `registrarPostHog` los recibe (ver Analytics.tsx).
 */
type InstanciaPostHog = {
  capture: (evento: string, props?: Record<string, unknown>) => void;
};

type ItemEncolado = { evento: keyof EventosLanding; props: Record<string, unknown> };

let instancia: InstanciaPostHog | null = null;
let cola: ItemEncolado[] = [];

function enviar(evento: keyof EventosLanding, props: Record<string, unknown>) {
  try {
    instancia?.capture(evento, props);
  } catch {
    // Nunca propaga: un evento perdido no puede romper la página.
  }
}

export function registrarPostHog(nuevaInstancia: InstanciaPostHog): void {
  instancia = nuevaInstancia;
  const pendientes = cola;
  cola = [];
  for (const item of pendientes) enviar(item.evento, item.props);
}

export function track<E extends keyof EventosLanding>(evento: E, props: EventosLanding[E]): void {
  try {
    const propsPlanas = props as Record<string, unknown>;
    if (instancia) {
      enviar(evento, propsPlanas);
    } else {
      cola.push({ evento, props: propsPlanas });
    }
  } catch {
    // Nunca propaga.
  }
}
