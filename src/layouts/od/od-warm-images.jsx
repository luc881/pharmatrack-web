'use client';

import { useState, useEffect, useContext, createContext, useSyncExternalStore } from 'react';

// ----------------------------------------------------------------------
// Fotos «tibias»: en el home, las fotos de más abajo se piden en cuanto la
// página termina de cargar (mientras se ve el loader y la portada, cuando la
// red ya no hace nada) en vez de esperar a que llegues a ellas: al bajar ya
// están, sin que aparezcan de golpe. Solo dentro de <WarmImages> (el home): en
// el catálogo serían cientos. Solo en computadora; nunca con «ahorro de datos» ni en 2G.
// ----------------------------------------------------------------------

const WarmContext = createContext(false);

export function WarmImages({ children }) {
  return <WarmContext.Provider value>{children}</WarmContext.Provider>;
}

let idle = false;
let started = false;
const listeners = new Set();

function start() {
  if (started) return;
  started = true;
  const connection = navigator.connection;
  if (connection?.saveData || /2g/.test(connection?.effectiveType ?? '')) return;
  // En celular no: pedir y decodificar ~30 fotos de golpe compite con el video
  // de la portada y traba el scroll. Ahí basta el lazy del navegador (pide la
  // foto 1-3 pantallas antes) más el desvanecido de OdImage.
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ready = () => {
    idle = true;
    listeners.forEach((notify) => notify());
  };
  const whenIdle = () =>
    window.requestIdleCallback
      ? requestIdleCallback(ready, { timeout: 2000 })
      : setTimeout(ready, 300);
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}

const subscribe = (notify) => {
  start();
  listeners.add(notify);
  return () => listeners.delete(notify);
};

// 'lazy' hasta que la página quedó libre; luego 'eager' dentro de <WarmImages>,
// solo si la foto se muestra: una oculta en esta pantalla (display: none, p.
// ej. la de respaldo de una escena 3D que en celular no sale) con 'eager' se
// descargaría igual
export function useImageLoading(ref) {
  const warm = useContext(WarmContext);
  const ready = useSyncExternalStore(
    subscribe,
    () => idle,
    () => false
  );
  const [eager, setEager] = useState(false);
  useEffect(() => {
    if (warm && ready && ref.current?.getClientRects().length) setEager(true);
  }, [warm, ready, ref]);
  return eager ? 'eager' : 'lazy';
}
