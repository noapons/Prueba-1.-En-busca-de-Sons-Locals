import { CONFIG } from './config.js';
import { FASES } from './estado.js';

export function crearHud(callbacks) {
  const vidasIconos = document.getElementById('vidas-iconos');
  const vidasTexto = document.getElementById('vidas-texto');
  const discosTexto = document.getElementById('discos-texto');
  const puntosTexto = document.getElementById('puntos-texto');
  const proximaVidaTexto = document.getElementById('proxima-vida-texto');
  const progresoTexto = document.getElementById('progreso-texto');
  const capaAvisos = document.getElementById('capa-avisos');

  const btnSonido = document.getElementById('btn-sonido');
  const btnJugar = document.getElementById('btn-jugar');
  const btnReintentarVictoria = document.getElementById('btn-reintentar-victoria');
  const btnReintentarIncompleto = document.getElementById('btn-reintentar-incompleto');
  const btnReintentarDerrota = document.getElementById('btn-reintentar-derrota');

  const pantallas = {
    [FASES.INICIO]: document.getElementById('pantalla-inicio'),
    [FASES.VICTORIA]: document.getElementById('pantalla-victoria'),
    [FASES.INCOMPLETO]: document.getElementById('pantalla-incompleto'),
    [FASES.DERROTA]: document.getElementById('pantalla-derrota'),
  };

  const victoriaDiscos = document.getElementById('victoria-discos');
  const victoriaPuntos = document.getElementById('victoria-puntos');
  const victoriaVidas = document.getElementById('victoria-vidas');
  const incompletoDiscos = document.getElementById('incompleto-discos');
  const incompletoPuntos = document.getElementById('incompleto-puntos');
  const incompletoMensaje = document.getElementById('incompleto-mensaje');
  const derrotaDiscos = document.getElementById('derrota-discos');
  const derrotaPuntos = document.getElementById('derrota-puntos');

  const corazones = [];
  for (let i = 0; i < CONFIG.jugador.vidasMaximas; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'corazon-icono');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
    );
    path.setAttribute('fill', '#e11d48');
    svg.appendChild(path);
    vidasIconos.appendChild(svg);
    corazones.push(svg);
  }

  btnJugar.addEventListener('click', callbacks.onIniciar);
  btnReintentarVictoria.addEventListener('click', callbacks.onReintentar);
  btnReintentarIncompleto.addEventListener('click', callbacks.onReintentar);
  btnReintentarDerrota.addEventListener('click', callbacks.onReintentar);
  btnSonido.addEventListener('click', callbacks.onAlternarSonido);

  function mostrarAviso(texto, color, xPx, yPx) {
    if (!capaAvisos) return;
    const el = document.createElement('span');
    el.className = 'aviso-flotante';
    el.textContent = texto;
    el.style.color = color;
    el.style.left = `${xPx}px`;
    el.style.top = `${yPx}px`;
    capaAvisos.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 850);
  }

  function limpiarAvisos() {
    if (capaAvisos) {
      capaAvisos.replaceChildren();
    }
  }

  function actualizar(estado) {
    for (let i = 0; i < corazones.length; i++) {
      corazones[i].classList.toggle('perdida', i >= estado.vidas);
    }

    vidasTexto.textContent = `${estado.vidas}/${CONFIG.jugador.vidasMaximas}`;
    discosTexto.textContent = `${estado.discos}/${CONFIG.nivel.totalDiscos}`;
    puntosTexto.textContent = String(estado.puntos);

    const restoVida = estado.puntos % CONFIG.reglas.puntosParaRecuperarVida;
    proximaVidaTexto.textContent =
      estado.vidas >= CONFIG.jugador.vidasMaximas
        ? '(vida al máx.)'
        : `(${restoVida}/${CONFIG.reglas.puntosParaRecuperarVida} vida)`;

    const pct = Math.min(
      100,
      Math.max(0, Math.round((estado.distanciaRecorrida / CONFIG.nivel.distanciaMeta) * 100))
    );
    progresoTexto.textContent = `Meta: ${pct}%`;

    btnSonido.textContent = estado.sonidoActivo ? 'Sonido: Sí' : 'Sonido: No';
    btnSonido.setAttribute('aria-pressed', String(!estado.sonidoActivo));

    for (const [fase, elemento] of Object.entries(pantallas)) {
      elemento.hidden = estado.fase !== fase;
    }

    if (estado.fase === FASES.VICTORIA) {
      victoriaDiscos.textContent = `${estado.discos}/${CONFIG.nivel.totalDiscos}`;
      victoriaPuntos.textContent = String(estado.puntos);
      victoriaVidas.textContent = `${estado.vidas}/${CONFIG.jugador.vidasMaximas}`;
    } else if (estado.fase === FASES.INCOMPLETO) {
      const faltan = CONFIG.nivel.totalDiscos - estado.discos;
      incompletoDiscos.textContent = `${estado.discos}/${CONFIG.nivel.totalDiscos}`;
      incompletoPuntos.textContent = String(estado.puntos);
      incompletoMensaje.textContent = `Has llegado a la meta con ${estado.discos} de ${CONFIG.nivel.totalDiscos} discos. Te ${faltan === 1 ? 'falta 1 disco' : `faltan ${faltan} discos`} de Sanspok para completar Odisea Funkypunk.`;
    } else if (estado.fase === FASES.DERROTA) {
      derrotaDiscos.textContent = `${estado.discos}/${CONFIG.nivel.totalDiscos}`;
      derrotaPuntos.textContent = String(estado.puntos);
    }
  }

  return { actualizar, mostrarAviso, limpiarAvisos };
}
