'use client';

import { useRef, useState, useEffect } from 'react';

// ----------------------------------------------------------------------
// Montaje compartido de las escenas three.js (portado del handoff).
// - importación dinámica: three no entra al bundle inicial
// - no monta en viewport < 700px ni con prefers-reduced-motion (degrada a la
//   imagen de respaldo del contenedor)
// - render pausado fuera de pantalla (IntersectionObserver)
// - dispose() de geometrías, materiales y renderer al desmontar
// Devuelve { ref, mounted }: `mounted` sirve para ocultar el respaldo cuando la
// escena ya está en pantalla.
// ----------------------------------------------------------------------

export function useThreeScene(build, opts) {
  const ref = useRef(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || window.innerWidth < (opts.minWidth ?? 700)) return undefined;

    let disposed = false;
    let cleanup = () => {};
    let wait = null;

    const start = async () => {
      const THREE = await import('three');
      if (disposed) return;

      const width = el.clientWidth || 380;
      const height = el.clientHeight || 500;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: opts.background == null });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      if (opts.background != null) scene.background = new THREE.Color(opts.background);
      const camera = new THREE.PerspectiveCamera(opts.fov, width / height, 0.1, 100);
      camera.position.set(...opts.position);
      camera.lookAt(...(opts.lookAt ?? [0, 0, 0]));

      const step = build(THREE, { scene, camera, width, height, renderer });
      setMounted(true);

      // Fuera de pantalla se prepara lo que el primer dibujo haría de golpe:
      // compilar los shaders (en paralelo, sin trabar) y subir las texturas de
      // a una en ratos libres. Antes el primer render al entrar congelaba la
      // página ~1.5 s (libro de fichas). Se repite si llegan modelos nuevos o
      // la luz HDR (cambia los shaders de todo).
      let warmed = '';
      let frames = 0;
      let compiling = false;
      let rt = null;
      const uploads = new Set();
      let pumping = false;
      const later = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 300 }) : setTimeout(fn, 16));
      const pump = () => {
        const [tex] = uploads;
        if (!tex || disposed) {
          pumping = false;
          return;
        }
        uploads.delete(tex);
        renderer.initTexture(tex);
        later(pump);
      };
      const warm = () => {
        if (compiling) return;
        let meshes = 0;
        let glass = false;
        const textures = new Set();
        scene.traverse((o) => {
          if (!o.isMesh) return;
          meshes += 1;
          [].concat(o.material).forEach((m) => {
            if (m?.transmission > 0) glass = true;
            Object.values(m ?? {}).forEach((v) => v?.isTexture && textures.add(v));
          });
        });
        const key = `${meshes}:${textures.size}:${scene.environment?.uuid}:${scene.background?.uuid ?? scene.background}`;
        if (key === warmed) return;
        warmed = key;
        compiling = true;
        const done = () => {
          compiling = false;
          // texturas aparte: subirlas no detiene la compilación de modelos que lleguen después
          textures.forEach((t) => uploads.add(t));
          if (!pumping) {
            pumping = true;
            later(pump);
          }
        };
        // con vidrio (transmission) three dibuja la escena otra vez a una textura
        // sin tone mapping: son otros shaders, se preparan también
        const jobs = [renderer.compileAsync(scene, camera)];
        if (glass) {
          rt ??= new THREE.WebGLRenderTarget(1, 1);
          renderer.setRenderTarget(rt);
          jobs.push(renderer.compileAsync(scene, camera));
          renderer.setRenderTarget(null);
        }
        Promise.all(jobs).then(done, done);
      };

      let raf = 0;
      let visible = true;
      const tick = (t) => {
        raf = requestAnimationFrame(tick);
        if (!visible) {
          frames += 1;
          if (frames % 30 === 0) warm();
          return;
        }
        step(t);
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(tick);

      const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: '120px' });
      io.observe(el);

      const onResize = () => {
        const w = el.clientWidth || width;
        const h = el.clientHeight || height;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      window.addEventListener('resize', onResize);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener('resize', onResize);
        scene.traverse((obj) => {
          obj.geometry?.dispose?.();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat?.dispose?.();
        });
        rt?.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // `lazy`: no se arma con la carga de la página, sino en un rato libre
    // después (o antes, si el contenedor ya está a pantalla y media). Antes
    // solo al acercarse: armarlo congelaba el scroll justo ahí.
    let idle = 0;
    if (opts.lazy) {
      let started = false;
      const go = () => {
        if (started || disposed) return;
        started = true;
        wait.disconnect();
        start();
      };
      wait = new IntersectionObserver(([entry]) => entry.isIntersecting && go(), { rootMargin: '150% 0px' });
      wait.observe(el);
      const later = () => {
        idle = window.requestIdleCallback ? requestIdleCallback(go, { timeout: 6000 }) : setTimeout(go, 3000);
      };
      if (document.readyState === 'complete') later();
      else window.addEventListener('load', later, { once: true });
    } else start();

    return () => {
      disposed = true;
      wait?.disconnect();
      if (window.cancelIdleCallback) cancelIdleCallback(idle);
      else clearTimeout(idle);
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, mounted };
}
