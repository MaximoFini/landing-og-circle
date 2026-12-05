import type { EventosLanding } from './catalogo';

/**
 * Para elementos renderizados en `page.tsx` (server component, sin
 * `onClick`): deja los `data-*` tipados y el listener delegado de
 * `Analytics.tsx` hace el `track()` real al detectar el click.
 */
export function trackAttrs<E extends keyof EventosLanding>(
  evento: E,
  props: EventosLanding[E],
): { 'data-evento': E; 'data-props': string } {
  return { 'data-evento': evento, 'data-props': JSON.stringify(props) };
}
