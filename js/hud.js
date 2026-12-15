import { CONFIG, obtenerNivelConfig } from './config.js';
import { FASES } from './estado.js';

export function crearHud(callbacks) {
  const aplicacion = document.getElementById('aplicacion');
  const hudNivelTitulo = document.getElementById('hud-nivel-titulo');
  const vidasIconos = document.getElementById('vidas-iconos');
  const vidasTexto = document.getElementById('vidas-texto');
  const discosTexto = document.getElementById('discos-texto');
  const puntosTexto = document.getElementById('puntos-texto');
  const proximaVidaTexto = document.getElementById('proxima-vida-texto');
  const barraCancionTexto = document.getElementById('barra-cancion-texto');
  const progresoTexto = document.getElementById('progreso-texto');
  const capaAvisos = document.getElementById('capa-avisos');

  const guiaEnJuego = document.getElementById('guia-en-juego');
  const guiaTextoEnJuego = document.getElementById('guia-texto-en-juego');

  const btnSonido = document.getElementById('btn-sonido');
  const btnTutorialContinuar = document.getElementById('btn-tutorial-continuar');
  const btnTutorialAtras = document.getElementById('btn-tutorial-atras');
  const btnJugar = document.getElementById('btn-jugar');
  const btnSiguienteFase = document.getElementById('btn-siguiente-fase');
  const btnReiniciarTodo = document.getElementById('btn-reiniciar-todo');
  const btnReintentarDerrota = document.getElementById('btn-reintentar-derrota');

  const tutorialPaso1 = document.getElementById('tutorial-paso-1');
  const tutorialPaso2 = document.getElementById('tutorial-paso-2');
  const tutorialMetaDiscos = document.getElementById('tutorial-meta-discos');

  const pantallas = {
    [FASES.INICIO]: document.getElementById('pantalla-inicio'),
    [FASES.VICTORIA_FASE]: document.getElementById('pantalla-victoria-fase'),
    [FASES.VICTORIA_FINAL]: document.getElementById('pantalla-victoria-final'),
    [FASES.DERROTA]: document.getElementById('pantalla-derrota'),
  };

  const inicioSobretitulo = document.getElementById('inicio-sobretitulo');
  const tituloInicio = document.getElementById('titulo-inicio');
  const inicioBocadillo = document.getElementById('inicio-bocadillo');

  const victoriaFaseSobretitulo = document.getElementById('victoria-fase-sobretitulo');
  const victoriaFaseDiscos = document.getElementById('victoria-fase-discos');
  const victoriaFasePuntos = document.getElementById('victoria-fase-puntos');
  const victoriaFaseVidas = document.getElementById('victoria-fase-vidas');
  const victoriaFaseBocadillo = document.getElementById('victoria-fase-bocadillo');

  const coleccionFinalLista = document.getElementById('coleccion-final-lista');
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

  let timerGuia = null;
  let tutorialPaso = 1;

  function mostrarPasoTutorial(paso) {
    tutorialPaso = paso;
    if (tutorialPaso1) tutorialPaso1.hidden = paso !== 1;
    if (tutorialPaso2) tutorialPaso2.hidden = paso !== 2;
  }

  btnTutorialContinuar?.addEventListener('click', () => {
    mostrarPasoTutorial(2);
  });
  btnTutorialAtras?.addEventListener('click', () => {
    mostrarPasoTutorial(1);
  });
  btnJugar.addEventListener('click', callbacks.onIniciar);
  btnSiguienteFase.addEventListener('click', callbacks.onSiguienteFase);
  btnReiniciarTodo.addEventListener('click', callbacks.onReiniciarAventura);
  btnReintentarDerrota.addEventListener('click', callbacks.onReintentarFase);
  btnSonido.addEventListener('click', callbacks.onAlternarSonido);

  function mostrarGuiaEnJuego(texto) {
    if (!guiaEnJuego || !guiaTextoEnJuego) return;
    if (timerGuia) {
      window.clearTimeout(timerGuia);
    }
    guiaTextoEnJuego.textContent = texto;
    guiaEnJuego.hidden = false;
    timerGuia = window.setTimeout(() => {
      guiaEnJuego.hidden = true;
    }, 5200);
  }

  function ocultarGuiaEnJuego() {
    if (timerGuia) {
      window.clearTimeout(timerGuia);
      timerGuia = null;
    }
    if (guiaEnJuego) {
      guiaEnJuego.hidden = true;
    }
  }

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

  function aplicarTemaUI(tema) {
    aplicacion.classList.remove('tema-alicia', 'tema-verano', 'tema-pirata');
    aplicacion.classList.add(`tema-${tema}`);
  }

  function actualizar(estado) {
    const nivel = obtenerNivelConfig(estado.indiceNivel);
    aplicarTemaUI(nivel.tema);

    hudNivelTitulo.textContent = `Fase ${nivel.numero}/3: ${nivel.titulo} — ${nivel.artista}`;
    barraCancionTexto.textContent = `Banda sonora: ${nivel.cancion} (${nivel.artista}) · Controles: ↑ / ↓ o deslizar`;

    for (let i = 0; i < corazones.length; i++) {
      corazones[i].classList.toggle('perdida', i >= estado.vidas);
    }

    vidasTexto.textContent = `${estado.vidas}/${CONFIG.jugador.vidasMaximas}`;
    discosTexto.textContent = `${estado.discos}/${nivel.totalDiscos}`;
    puntosTexto.textContent = String(estado.puntos);

    const restoVida = estado.puntos % CONFIG.reglas.puntosParaRecuperarVida;
    proximaVidaTexto.textContent =
      estado.vidas >= CONFIG.jugador.vidasMaximas
        ? '(vida al máx.)'
        : `(${restoVida}/${CONFIG.reglas.puntosParaRecuperarVida} vida)`;

    progresoTexto.textContent = `Objetivo: ${estado.discos}/${nivel.totalDiscos} discos`;

    btnSonido.textContent = estado.sonidoActivo ? 'Sonido: Sí' : 'Sonido: No';
    btnSonido.setAttribute('aria-pressed', String(!estado.sonidoActivo));

    for (const [fase, elemento] of Object.entries(pantallas)) {
      elemento.hidden = estado.fase !== fase;
    }

    if (estado.fase === FASES.INICIO) {
      inicioSobretitulo.textContent = `Fase ${nivel.numero} de 3 · ${nivel.procedencia} · ${nivel.artista}`;
      tituloInicio.textContent = nivel.titulo;
      inicioBocadillo.textContent = nivel.presentacion;
      if (tutorialMetaDiscos) {
        tutorialMetaDiscos.textContent = `${nivel.totalDiscos}/${nivel.totalDiscos}`;
      }
      btnJugar.textContent = `Empezar Fase ${nivel.numero}`;
      mostrarPasoTutorial(tutorialPaso);
    } else {
      tutorialPaso = 1;
    }

    if (estado.fase === FASES.VICTORIA_FASE) {
      const siguiente = obtenerNivelConfig(estado.indiceNivel + 1);
      victoriaFaseSobretitulo.textContent = `Fase ${nivel.numero} completada · ${nivel.artista}`;
      victoriaFaseDiscos.textContent = `${estado.discos}/${nivel.totalDiscos}`;
      victoriaFasePuntos.textContent = String(estado.puntos);
      victoriaFaseVidas.textContent = `${estado.vidas}/${CONFIG.jugador.vidasMaximas}`;
      victoriaFaseBocadillo.textContent = siguiente.presentacion;
      btnSiguienteFase.textContent = `Continuar a Fase ${siguiente.numero}: ${siguiente.titulo}`;
    } else if (estado.fase === FASES.VICTORIA_FINAL) {
      coleccionFinalLista.replaceChildren();
      for (const item of estado.coleccionCompletada) {
        const fila = document.createElement('div');
        fila.className = 'coleccion-fila';
        const info = document.createElement('span');
        info.textContent = `Fase ${item.numero} · ${item.artista} — «${item.titulo}» (${item.cancion})`;
        const meta = document.createElement('span');
        meta.className = 'coleccion-meta';
        meta.textContent = `${item.discos}/${item.totalDiscos} discos`;
        fila.append(info, meta);
        coleccionFinalLista.appendChild(fila);
      }
    } else if (estado.fase === FASES.DERROTA) {
      derrotaDiscos.textContent = `${estado.discos}/${nivel.totalDiscos}`;
      derrotaPuntos.textContent = String(estado.puntos);
    }
  }

  return {
    actualizar,
    mostrarAviso,
    limpiarAvisos,
    mostrarGuiaEnJuego,
    ocultarGuiaEnJuego,
  };
}
