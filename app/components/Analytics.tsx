'use client';

import { useEffect } from 'react';
import { registrarPostHog, track } from '../lib/analytics/track';
import type { EventosLanding, Seccion } from '../lib/analytics/catalogo';

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

const OG_INTERNO_COOKIE = 'og_interno';
const UMBRAL_SECCION = 0.4;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function esProduccionEnElDominio(): boolean {
  return (
    process.env.NEXT_PUBLIC_APP_ENV === 'production' &&
    window.location.hostname === 'ogcircle.com.ar'
  );
}

function leerCookie(nombre: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${nombre}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function marcarInternoSiCorresponde(posthog: typeof import('posthog-js').default) {
  const params = new URLSearchParams(window.location.search);
  const pideInterno = params.get('og_interno') === '1';
  const yaTeniaCookie = leerCookie(OG_INTERNO_COOKIE) === '1';

  if (pideInterno && !yaTeniaCookie) {
    const unAnio = 60 * 60 * 24 * 365;
    document.cookie = `${OG_INTERNO_COOKIE}=1; max-age=${unAnio}; path=/; domain=.ogcircle.com.ar; samesite=lax`;
  }

  if (pideInterno || yaTeniaCookie) {
    posthog.setPersonProperties({ es_interno: true });
  }
}

/* Separado de `window.fbq` a propósito: en producción ya hay OTRO pixel de
   Meta cargado fuera de este repo (ninguna página de `landing-og` lo inyecta;
   lo pone algo externo a este código). Si el guard de abajo fuera
   `!PIXEL_ID || window.fbq`, ese pixel ajeno ganaría la carrera (carga antes
   que nuestro efecto diferido) y nuestro propio `fbq('init', PIXEL_ID)` jamás
   correría. Meta soporta varios pixels sobre el mismo `fbq` compartido: no
   hace falta "ganarle" al otro, solo registrar el nuestro además del que ya
   esté. */
let pixelPropioInicializado = false;

function cargarPixel() {
  if (!PIXEL_ID || pixelPropioInicializado) return;

  if (!window.fbq) {
    /* biome-ignore lint/suspicious/noExplicitAny: snippet oficial de Meta, no se reescribe a mano */
    const w = window as any;
    w.fbq = function fbq(...args: unknown[]) {
      (w.fbq.queue = w.fbq.queue || []).push(args);
    };
    w.fbq.queue = [];
    w.fbq.loaded = true;
    w.fbq.version = '2.0';

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  // `trackSingle`, no `track`: así el evento va solo a NUESTRO pixel, no
  // también al pixel ajeno que pueda compartir este mismo `fbq`.
  window.fbq?.('init', PIXEL_ID);
  window.fbq?.('trackSingle', PIXEL_ID, 'PageView');
  pixelPropioInicializado = true;
}

async function cargarPostHog() {
  const posthog = (await import('posthog-js')).default;
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY ?? '', {
    api_host: '/ingest',
    ui_host: 'https://us.posthog.com',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    autocapture: false,
    enable_heatmaps: true,
    session_recording: { maskAllInputs: true },
    cross_subdomain_cookie: true,
    person_profiles: 'always',
  });
  marcarInternoSiCorresponde(posthog);
  registrarPostHog(posthog);
}

/* Listener delegado: lee data-evento/data-props de los elementos que
   `trackAttrs` deja en page.tsx (server component, sin onClick). */
function onDocumentClick(e: MouseEvent) {
  const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-evento]');
  if (!target) return;

  const evento = target.dataset.evento as keyof EventosLanding | undefined;
  const propsRaw = target.dataset.props;
  if (!evento) return;

  try {
    const props = propsRaw ? JSON.parse(propsRaw) : {};
    track(evento, props);
    if (evento === 'triage_elegido' && props.perfil) {
      import('posthog-js').then(({ default: posthog }) => {
        posthog.setPersonProperties({ perfil_triage: props.perfil });
      });
    }
  } catch {
    // data-props corrupto: no se manda nada, no se rompe el click.
  }
}

/* Una sección por pageview: el Set se recrea en cada montaje (navegaciones
   client-side de Next re-ejecutan el efecto porque el componente vive en el
   layout raíz, que no se desmonta — por eso se reinicia a mano cuando
   cambia la ruta no aplica acá, es SPA de una sola página). */
function observarSecciones() {
  const vistas = new Set<Seccion>();
  const elementos = document.querySelectorAll<HTMLElement>('[data-seccion]');
  if (elementos.length === 0) return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const seccion = entry.target.getAttribute('data-seccion') as Seccion | null;
        if (!seccion || vistas.has(seccion)) continue;
        vistas.add(seccion);
        track('seccion_vista', { seccion });
        if (seccion === 'precios' && PIXEL_ID && pixelPropioInicializado) {
          window.fbq?.('trackSingle', PIXEL_ID, 'ViewContent');
        }
        observer.unobserve(entry.target);
      }
    },
    { threshold: UMBRAL_SECCION },
  );

  for (const el of Array.from(elementos)) observer.observe(el);
  return () => observer.disconnect();
}

/* Carga diferida: igual patrón que MoonLoader (load + requestIdleCallback),
   para que PostHog/Pixel nunca compitan con el LCP. */
export default function Analytics() {
  useEffect(() => {
    if (!esProduccionEnElDominio()) return;

    let cancelled = false;
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;
    let limpiarObserver: (() => void) | undefined;

    const iniciar = () => {
      if (cancelled) return;
      cargarPostHog().then(() => {
        if (!cancelled) limpiarObserver = observarSecciones();
      });
      cargarPixel();
    };

    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(iniciar, { timeout: 2500 });
      } else {
        timeoutHandle = window.setTimeout(iniciar, 800);
      }
    };

    if (document.readyState === 'complete') {
      schedule();
    } else {
      window.addEventListener('load', schedule, { once: true });
    }

    document.addEventListener('click', onDocumentClick);

    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
      document.removeEventListener('click', onDocumentClick);
      if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle);
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
      limpiarObserver?.();
    };
  }, []);

  return null;
}
