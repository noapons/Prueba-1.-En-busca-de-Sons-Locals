import { CONFIG } from './config.js';

export const FASES = Object.freeze({
  INICIO: 'inicio',
  JUGANDO: 'jugando',
  VICTORIA: 'victoria',
  INCOMPLETO: 'incompleto',
  DERROTA: 'derrota',
});

export function crearEstadoInicial() {
  return {
    fase: FASES.INICIO,
    vidas: CONFIG.jugador.vidasIniciales,
    discos: 0,
    puntos: 0,
    distanciaRecorrida: 0,
    velocidadActual: CONFIG.velocidad.inicial,
    tiempoTranscurrido: 0,
    sonidoActivo: true,
    ultimoEventoTexto: '',
    ultimoEventoTipo: '',
    ultimoEventoTiempo: 0,
  };
}

export function reiniciarEstado(estado) {
  const sonidoPrevio = estado.sonidoActivo;
  Object.assign(estado, crearEstadoInicial());
  estado.sonidoActivo = sonidoPrevio;
}

export function registrarEvento(estado, texto, tipo) {
  estado.ultimoEventoTexto = texto;
  estado.ultimoEventoTipo = tipo;
  estado.ultimoEventoTiempo = 1.15;
}
