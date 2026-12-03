import { CONFIG } from './config.js';

export function registrarControles(elementoTactil, onMoverLinea) {
  let toqueActivoY = null;

  const manejarTecla = (evento) => {
    if (evento.key === 'ArrowUp' || evento.key === 'ArrowDown') {
      evento.preventDefault();
      if (evento.repeat) return;
      onMoverLinea(evento.key === 'ArrowUp' ? -1 : 1);
    }
  };

  const iniciarToque = (evento) => {
    if (evento.touches && evento.touches.length > 0) {
      toqueActivoY = evento.touches[0].clientY;
    }
  };

  const moverToque = (evento) => {
    if (toqueActivoY === null || !evento.touches || evento.touches.length === 0) {
      return;
    }
    const yActual = evento.touches[0].clientY;
    const delta = yActual - toqueActivoY;
    if (Math.abs(delta) >= CONFIG.controles.umbralDeslizamientoPx) {
      onMoverLinea(delta < 0 ? -1 : 1);
      toqueActivoY = yActual;
    }
  };

  const terminarToque = () => {
    toqueActivoY = null;
  };

  window.addEventListener('keydown', manejarTecla);
  elementoTactil.addEventListener('touchstart', iniciarToque, { passive: true });
  elementoTactil.addEventListener('touchmove', moverToque, { passive: true });
  elementoTactil.addEventListener('touchend', terminarToque, { passive: true });
  elementoTactil.addEventListener('touchcancel', terminarToque, { passive: true });

  return () => {
    window.removeEventListener('keydown', manejarTecla);
    elementoTactil.removeEventListener('touchstart', iniciarToque);
    elementoTactil.removeEventListener('touchmove', moverToque);
    elementoTactil.removeEventListener('touchend', terminarToque);
    elementoTactil.removeEventListener('touchcancel', terminarToque);
  };
}
