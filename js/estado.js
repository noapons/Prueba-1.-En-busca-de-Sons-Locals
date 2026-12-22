import { CONFIG, NIVELES, obtenerNivelConfig } from './config.js';

export const FASES = Object.freeze({
  PORTADA: 'portada',
  INICIO: 'inicio',
  JUGANDO: 'jugando',
  VICTORIA_FASE: 'victoriaFase',
  VICTORIA_FINAL: 'victoriaFinal',
  DERROTA: 'derrota',
});

export function crearEstadoInicial() {
  const nivel = obtenerNivelConfig(0);
  return {
    fase: FASES.PORTADA,
    indiceNivel: 0,
    vidas: CONFIG.jugador.vidasIniciales,
    discos: 0,
    puntos: 0,
    distanciaRecorrida: 0,
    velocidadActual: nivel.velocidadInicial,
    tiempoTranscurrido: 0,
    sonidoActivo: true,
    avisoVidaMostrado: false,
    coleccionCompletada: [],
  };
}

export function prepararNivel(estado, indiceNivel) {
  const nivel = obtenerNivelConfig(indiceNivel);
  estado.indiceNivel = indiceNivel;
  estado.vidas = CONFIG.jugador.vidasIniciales;
  estado.discos = 0;
  estado.puntos = 0;
  estado.distanciaRecorrida = 0;
  estado.velocidadActual = nivel.velocidadInicial;
  estado.tiempoTranscurrido = 0;
  estado.avisoVidaMostrado = false;
}

export function reiniciarAventura(estado) {
  const sonidoPrevio = estado.sonidoActivo;
  Object.assign(estado, crearEstadoInicial());
  estado.fase = FASES.INICIO;
  estado.sonidoActivo = sonidoPrevio;
}

export function registrarNivelCompletado(estado) {
  const nivel = obtenerNivelConfig(estado.indiceNivel);
  const existente = estado.coleccionCompletada.find((n) => n.id === nivel.id);
  const resumen = {
    id: nivel.id,
    numero: nivel.numero,
    titulo: nivel.titulo,
    artista: nivel.artista,
    cancion: nivel.cancion,
    discos: estado.discos,
    totalDiscos: nivel.totalDiscos,
    puntos: estado.puntos,
  };
  if (existente) {
    Object.assign(existente, resumen);
  } else {
    estado.coleccionCompletada.push(resumen);
  }
}

export function esUltimoNivel(indiceNivel) {
  return indiceNivel >= NIVELES.length - 1;
}
