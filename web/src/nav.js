/* Botón «Atrás» en toda la aplicación (y el botón atrás del celular).
   Cada cambio de pantalla o ventana abierta guarda cómo volver; «Atrás» deshace el último. */
import { useEffect, useRef, useState } from 'react';

const pila = []; // funciones que restauran la pantalla anterior
const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => f(pila.length));

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', (e) => {
    const n = e.state && e.state.cj ? e.state.n : 0; // cuántos pasos deben quedar
    while (pila.length > n) { const r = pila.pop(); try { r(); } catch { /* la pantalla ya no existe */ } }
    avisar();
  });
}

export function empujar(restaurar) {
  pila.push(restaurar);
  try { history.pushState({ cj: true, n: pila.length }, ''); } catch { /* sin historial (vista previa) */ }
  avisar();
}
// Se cerró desde la pantalla (no con «Atrás»): se quita su paso sin ejecutar nada
export function quitar(restaurar) {
  const i = pila.lastIndexOf(restaurar); if (i < 0) return;
  pila.splice(i, 1); avisar();
  try { history.back(); } catch { /* sin historial */ }
}
export function atras() { if (pila.length) { try { history.back(); } catch { pila.pop()?.(); avisar(); } } }
export function reiniciarNav() { pila.length = 0; avisar(); }

export function useHayAtras() {
  const [n, setN] = useState(pila.length);
  useEffect(() => { oyentes.add(setN); return () => oyentes.delete(setN); }, []);
  return n > 0;
}

// useState que recuerda el paso: ir(v) guarda cómo volver al valor anterior
export function usePaso(inicial) {
  const [v, setV] = useState(inicial), actual = useRef(inicial);
  actual.current = v;
  const ir = (nuevo) => {
    const prev = actual.current; if (nuevo === prev) return;
    empujar(() => setV(prev)); setV(nuevo);
  };
  return [v, ir, setV];
}

// Para ventanas (hojas): al abrirse guardan un paso; «Atrás» las cierra
export function usePasoVentana(abierta, alCerrar) {
  const fn = useRef(null), cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useEffect(() => {
    if (abierta && !fn.current) { const f = () => { fn.current = null; cerrar.current?.(); }; fn.current = f; empujar(f); }
    if (!abierta && fn.current) { const f = fn.current; fn.current = null; quitar(f); }
  }, [abierta]);
  useEffect(() => () => { if (fn.current) { const f = fn.current; fn.current = null; quitar(f); } }, []);
}
