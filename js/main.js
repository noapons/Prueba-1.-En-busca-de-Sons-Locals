import * as THREE from 'three';
import { CONFIG, obtenerNivelConfig } from './config.js';
import {
  FASES,
  crearEstadoInicial,
  prepararNivel,
  reiniciarAventura,
  registrarNivelCompletado,
  esUltimoNivel,
} from './estado.js';
import { crearEscena3D } from './escena.js';
import {
  crearJugador3D,
  reiniciarJugador,
  moverJugadorLinea,
  actualizarJugador3D,
} from './jugador.js';
import { crearEntidadesNivel3D, comprobarColisiones } from './entidades.js';
import { registrarControles } from './controles.js';
import { crearHud } from './hud.js';
import { audio } from './audio.js';

const canvas = document.getElementById('juego-canvas');
const marcoCanvas = canvas.parentElement;

const isSoftwareGl = (() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isSoftwareGl,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = !isSoftwareGl;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const camera = new THREE.PerspectiveCamera(CONFIG.camara.fov, 16 / 9, 0.5, 120);

const estado = crearEstadoInicial();
let nivelActual = obtenerNivelConfig(estado.indiceNivel);

const escena3D = crearEscena3D(renderer, isSoftwareGl, nivelActual);
const jugador = crearJugador3D(escena3D.scene);
let entidadesCtrl = crearEntidadesNivel3D(escena3D.scene, nivelActual);

const _proyeccion = new THREE.Vector3();
let anchoVista = 1;
let altoVista = 1;
let camZActual = CONFIG.camara.distanciaZ;
let camDesfaseXActual = CONFIG.camara.desfaseX;

function ajustarTamanoRenderer() {
  const rect = marcoCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  anchoVista = rect.width;
  altoVista = rect.height;

  const aspect = rect.width / rect.height;
  camera.aspect = aspect;

  const factorEstrecho = aspect < 1.35 ? 1.35 / Math.max(0.6, aspect) : 1;
  camZActual = CONFIG.camara.distanciaZ * factorEstrecho;
  camDesfaseXActual = CONFIG.camara.desfaseX * Math.min(1.15, factorEstrecho);

  camera.updateProjectionMatrix();
  renderer.setSize(rect.width, rect.height, false);
}

function obtenerPosicionPantallaJugador() {
  _proyeccion.set(jugador.xMundo, jugador.yActual + 1.05, 0).project(camera);
  return {
    x: (_proyeccion.x * 0.5 + 0.5) * anchoVista,
    y: (-_proyeccion.y * 0.5 + 0.5) * altoVista,
  };
}

function cargarYArrancarNivel(indiceNivel) {
  audio.asegurarContexto();
  prepararNivel(estado, indiceNivel);
  nivelActual = obtenerNivelConfig(indiceNivel);
  escena3D.cargarNivel(nivelActual);
  reiniciarJugador(jugador);
  entidadesCtrl.destruir();
  entidadesCtrl = crearEntidadesNivel3D(escena3D.scene, nivelActual);
  hud.limpiarAvisos();
  estado.fase = FASES.JUGANDO;
  hud.ocultarGuiaEnJuego();
  hud.actualizar(estado);
  audio.iniciarMusicaNivel(nivelActual.tema);
}

function iniciarFaseActual() {
  cargarYArrancarNivel(estado.indiceNivel);
}

function avanzarASiguienteFase() {
  cargarYArrancarNivel(estado.indiceNivel + 1);
}

function reiniciarDesdeCero() {
  reiniciarAventura(estado);
  nivelActual = obtenerNivelConfig(0);
  escena3D.cargarNivel(nivelActual);
  reiniciarJugador(jugador);
  entidadesCtrl.destruir();
  entidadesCtrl = crearEntidadesNivel3D(escena3D.scene, nivelActual);
  hud.limpiarAvisos();
  hud.ocultarGuiaEnJuego();
  hud.ocultarAvisoVida();
  audio.detenerMusica();
  hud.actualizar(estado);
}

function alternarSonido() {
  estado.sonidoActivo = !estado.sonidoActivo;
  audio.establecerActivo(estado.sonidoActivo);
  if (estado.sonidoActivo && estado.fase === FASES.JUGANDO) {
    audio.asegurarContexto();
    audio.iniciarMusicaNivel(nivelActual.tema);
  }
  hud.actualizar(estado);
}

function entrarDesdePortada() {
  estado.sonidoActivo = true;
  audio.establecerActivo(true);
  audio.asegurarContexto();
  estado.fase = FASES.INICIO;
  hud.actualizar(estado);
}

const hud = crearHud({
  onEmpezarPortada: entrarDesdePortada,
  onIniciar: iniciarFaseActual,
  onSiguienteFase: avanzarASiguienteFase,
  onReiniciarAventura: reiniciarDesdeCero,
  onReintentarFase: iniciarFaseActual,
  onAlternarSonido: alternarSonido,
});

registrarControles(marcoCanvas, (deltaLinea) => {
  if (estado.fase !== FASES.JUGANDO) return;
  if (moverJugadorLinea(jugador, deltaLinea)) {
    audio.cambioLinea(deltaLinea);
  }
});

let contextoPerdido = false;
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  contextoPerdido = true;
});
canvas.addEventListener('webglcontextrestored', () => {
  contextoPerdido = false;
});

window.addEventListener('resize', ajustarTamanoRenderer);
ajustarTamanoRenderer();
hud.actualizar(estado);

let frameId = 0;
let ultimoTiempo = performance.now();

function afterDraw(cb) {
  const gl = renderer.getContext();
  if (!gl || typeof gl.fenceSync !== 'function') {
    frameId = window.setTimeout(cb, 80);
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      frameId = window.setTimeout(poll, 5);
    } else {
      if (sync) gl.deleteSync(sync);
      frameId = window.setTimeout(cb, 80);
    }
  };
  frameId = window.setTimeout(poll, 5);
}

function buclePrincipal() {
  const ahora = performance.now();
  const dt = Math.min(0.05, Math.max(0, (ahora - ultimoTiempo) / 1000));
  ultimoTiempo = ahora;

  if (estado.fase === FASES.JUGANDO) {
    estado.tiempoTranscurrido += dt;

    // La velocidad aumenta de forma gradual y constante con el avance y los discos conseguidos
    const velocidadObjetivo = Math.min(
      nivelActual.velocidadMaxima,
      nivelActual.velocidadInicial +
        estado.distanciaRecorrida * nivelActual.incrementoPorDistancia +
        estado.discos * nivelActual.incrementoPorDisco
    );
    estado.velocidadActual = THREE.MathUtils.damp(
      estado.velocidadActual,
      velocidadObjetivo,
      2.5,
      dt
    );
    const distanciaAnterior = estado.distanciaRecorrida;
    estado.distanciaRecorrida += estado.velocidadActual * dt;

    actualizarJugador3D(
      jugador,
      dt,
      estado.distanciaRecorrida,
      estado.velocidadActual,
      obtenerNivelConfig(0).velocidadInicial
    );
    const vidasAntes = estado.vidas;
    comprobarColisiones(
      entidadesCtrl.entidades,
      jugador,
      estado,
      nivelActual,
      (texto, color) => {
        const pos = obtenerPosicionPantallaJugador();
        hud.mostrarAviso(texto, color, pos.x, pos.y);
      },
      distanciaAnterior
    );

    if (
      estado.vidas < vidasAntes &&
      estado.vidas > 0 &&
      !estado.avisoVidaMostrado
    ) {
      estado.avisoVidaMostrado = true;
      hud.mostrarAvisoVida('¡Eh! Si recoges 10 notas recuperas 1 vida.');
      audio.toqueRadio();
    }

    if (estado.vidas <= 0) {
      estado.fase = FASES.DERROTA;
      jugador.tiempoParpadeoHerida = 0;
      jugador.modelo.visible = true;
      hud.ocultarGuiaEnJuego();
      hud.ocultarAvisoVida();
      audio.detenerMusica();
      audio.derrota();
    } else if (estado.discos >= nivelActual.totalDiscos) {
      hud.ocultarGuiaEnJuego();
      hud.ocultarAvisoVida();
      audio.detenerMusica();
      registrarNivelCompletado(estado);
      estado.fase = esUltimoNivel(estado.indiceNivel)
        ? FASES.VICTORIA_FINAL
        : FASES.VICTORIA_FASE;
      if (estado.fase === FASES.VICTORIA_FINAL) {
        audio.aplausos();
      } else {
        audio.victoria();
      }
    }

    hud.actualizar(estado);
  } else {
    estado.tiempoTranscurrido += dt * 0.5;
  }

  entidadesCtrl.actualizar(estado.tiempoTranscurrido, estado.distanciaRecorrida);
  escena3D.actualizar(estado.distanciaRecorrida, estado.tiempoTranscurrido, jugador.lineaObjetivo);

  const centroX = estado.distanciaRecorrida + camDesfaseXActual;
  camera.position.set(centroX, CONFIG.camara.desfaseY, camZActual);
  camera.lookAt(centroX, 0, 0);

  if (!contextoPerdido) {
    renderer.render(escena3D.scene, camera);
  }

  if (isSoftwareGl) {
    afterDraw(buclePrincipal);
  } else {
    frameId = requestAnimationFrame(buclePrincipal);
  }
}

window.addEventListener('beforeunload', () => {
  cancelAnimationFrame(frameId);
  clearTimeout(frameId);
  audio.detenerMusica();
  entidadesCtrl.destruir();
  escena3D.destruir();
  renderer.dispose();
});

buclePrincipal();
