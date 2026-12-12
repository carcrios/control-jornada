/* Escena del casco de obra en 3D (decorativa), como el concepto cinematográfico.
   Se carga aparte; si el celular no tiene WebGL, no aparece. Sigue el tema claro u oscuro. */
import React, { useEffect, useRef, useState } from 'react';

const esOscuro = () => { const t = document.documentElement.dataset.theme; return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); };

export default function Casco3D({ avance = 0, pulso = 0, listoDia = false }) {
  const ref = useRef(null), est = useRef({ avance: 0 }); const [listo, setListo] = useState(false);
  useEffect(() => {
    let vivo = true, raf = 0, limpiar = () => {};
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.movimiento === 'reducido';
    import('three').then((T) => {
      const cv = ref.current; if (!vivo || !cv) return;
      let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { return; }
      R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.toneMapping = T.ACESFilmicToneMapping;
      const S = new T.Scene(), C = new T.PerspectiveCamera(30, 1, 0.1, 60);
      const amb = new T.AmbientLight(0x223355, 0.8); S.add(amb);
      const k = new T.DirectionalLight(0xffe2cc, 1.6); k.position.set(4, 6, 5); S.add(k);
      const az = new T.PointLight(0x3d7bff, 40, 14); az.position.set(-4, 2, -3); S.add(az);
      const na = new T.PointLight(0xff5a1f, 14, 10); na.position.set(0, 0.4, 1.8); S.add(na);
      const mat = new T.MeshPhysicalMaterial({ color: 0xff6a10, roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 });
      const g = new T.Group();
      const dom = new T.Mesh(new T.SphereGeometry(1.2, 72, 44, 0, Math.PI * 2, 0, Math.PI / 2), mat); dom.scale.set(1, 1.02, 1.12); g.add(dom);
      const ala = new T.Mesh(new T.CylinderGeometry(1.55, 1.6, 0.09, 72), mat); ala.scale.set(1, 1, 1.18); ala.position.set(0, 0.02, 0.16); g.add(ala);
      const cr = new T.Mesh(new T.TorusGeometry(1.215, 0.09, 16, 72, Math.PI), mat); cr.rotation.y = Math.PI / 2; cr.scale.set(1, 1.02, 1.12); g.add(cr);
      [-0.45, 0.45].forEach((x) => { const n = new T.Mesh(new T.TorusGeometry(1.2, 0.045, 12, 72, Math.PI), mat); n.rotation.y = Math.PI / 2; n.position.x = x; n.scale.set(1, 0.93, 1.05); g.add(n); });
      const logo = new T.Mesh(new T.CircleGeometry(0.26, 40), new T.MeshPhysicalMaterial({ color: 0x0c1729, roughness: 0.3, clearcoat: 1 })); logo.position.set(0, 0.55, 1.22); logo.rotation.x = -0.42; g.add(logo);
      g.scale.setScalar(0.62); g.position.y = 1.25; g.rotation.x = 0.22; S.add(g);
      const baseM = new T.MeshBasicMaterial({ color: 0x1a2540 }); const base = new T.Mesh(new T.TorusGeometry(1.35, 0.02, 10, 160), baseM); base.rotation.x = Math.PI / 2; base.position.y = 0.9; S.add(base);
      const am = new T.MeshBasicMaterial({ color: 0xff7a3d }); let arco = null, ultimo = -1;
      const pintarArco = (v) => { v = Math.max(0.001, Math.min(1, v)); if (Math.abs(v - ultimo) < 0.004) return; ultimo = v; if (arco) { S.remove(arco); arco.geometry.dispose(); }
        arco = new T.Mesh(new T.TorusGeometry(1.35, 0.045, 12, 200, Math.PI * 2 * v), am); arco.rotation.x = Math.PI / 2; arco.rotation.z = Math.PI / 2; arco.position.y = 0.9; S.add(arco); };
      const brillo = new T.Mesh(new T.RingGeometry(0.9, 2.2, 80), new T.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.09, side: T.DoubleSide })); brillo.rotation.x = -Math.PI / 2; brillo.position.y = 0.88; S.add(brillo);
      const N = quieto ? 0 : 160, pg = new T.BufferGeometry(), pp = new Float32Array(N * 3), vel = [];
      for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 8; pp[i * 3 + 1] = Math.random() * 5 - 0.5; pp[i * 3 + 2] = (Math.random() - 0.5) * 6; vel.push(0.002 + Math.random() * 0.005); }
      pg.setAttribute('position', new T.BufferAttribute(pp, 3)); const pm = new T.PointsMaterial({ color: 0xffb27a, size: 0.035, transparent: true, opacity: 0.7 }); const pts = new T.Points(pg, pm); S.add(pts);
      const tema = () => { const o = esOscuro(); R.toneMappingExposure = o ? 0.85 : 1.0; amb.intensity = o ? 0.8 : 1.8; az.color.setHex(o ? 0x3d7bff : 0xffc9a8); baseM.color.setHex(o ? 0x1a2540 : 0xd5dae3); pm.color.setHex(o ? 0xffb27a : 0xff8a3d); pm.opacity = o ? 0.7 : 0.45; };
      tema(); const mo = new MutationObserver(tema); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); const mq = matchMedia('(prefers-color-scheme: dark)'); mq.addEventListener?.('change', tema);
      const tam = () => { const w = cv.clientWidth || 300, h = cv.clientHeight || 200; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); }; tam();
      const ro = new ResizeObserver(tam); ro.observe(cv);
      est.current = { ...est.current, g, am, pintarArco, salto: 0, giro: 0 }; pintarArco(est.current.avance);
      let t = 0; g.rotation.y = 0.6;
      const cuadro = () => { const e = est.current; t += 0.016; if (!quieto) { g.rotation.y += 0.006 + e.giro * 0.08; e.giro *= 0.95; }
        g.position.y = 1.25 + (quieto ? 0 : Math.sin(t * 1.2) * 0.06) + e.salto; e.salto *= 0.93;
        const a = pg.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 1] += vel[i]; if (a[i * 3 + 1] > 4.5) a[i * 3 + 1] = -0.5; } if (N) pg.attributes.position.needsUpdate = true;
        na.intensity = 14 + Math.sin(t * 2) * 3; brillo.material.opacity = 0.08 + Math.sin(t * 2) * 0.03;
        C.position.set(quieto ? 0 : Math.sin(t * 0.25) * 0.25, 1.95, 4.6); C.lookAt(0, 1.2, 0); R.render(S, C);
        if (!quieto && !document.hidden) raf = requestAnimationFrame(cuadro); };
      const vis = () => { if (!document.hidden && !quieto) { cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro); } };
      document.addEventListener('visibilitychange', vis); cuadro(); setListo(true);
      limpiar = () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); mo.disconnect(); ro.disconnect(); mq.removeEventListener?.('change', tema); R.dispose(); };
    }).catch(() => {});
    return () => { vivo = false; limpiar(); };
  }, []);
  useEffect(() => { est.current.avance = avance; est.current.pintarArco?.(avance); est.current.am?.color.set(listoDia ? 0x5fd3a6 : 0xff7a3d); }, [avance, listoDia]);
  useEffect(() => { if (pulso && est.current.g) { est.current.salto = 0.45; est.current.giro = 1; } }, [pulso]);
  return <canvas ref={ref} className={`casco3d${listo ? ' listo' : ''}`} aria-hidden="true" />;
}
