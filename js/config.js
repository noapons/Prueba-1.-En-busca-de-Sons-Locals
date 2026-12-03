export const CONFIG = {
  nivel: {
    titulo: 'Odisea Funkypunk',
    artista: 'Sanspok',
    distanciaMeta: 450,
    totalDiscos: 8,
  },

  escenario: {
    lineasPentagrama: 5,
    espacioEntreLineas: 2.05,
    radioLinea: 0.055,
    separacionCompas: 12,
    fondoZ: -0.75,
  },

  camara: {
    fov: 38,
    desfaseX: 5.8,
    desfaseY: 0.35,
    distanciaZ: 21.5,
    suavizadoX: 10,
  },

  velocidad: {
    inicial: 5.5,
    maxima: 10.2,
    incrementoPorSegundo: 0.072,
  },

  jugador: {
    lineaInicial: 2,
    velocidadCambioLinea: 16,
    radioColisionX: 0.72,
    radioColisionY: 0.68,
    vidasIniciales: 3,
    vidasMaximas: 3,
    duracionParpadeoHerida: 0.7,
    duracionDestelloCuracion: 0.65,
  },

  reglas: {
    danoCableRoto: 1,
    perdidaDiscoViniloRoto: 1,
    puntosPorNota: 1,
    puntosParaRecuperarVida: 10,
  },

  entidades: {
    margenInicio: 18,
    margenAntesMeta: 18,
    cantidadNotas: 44,
    cantidadCablesRotos: 20,
    cantidadVinilosRotos: 15,
    radioDisco: 0.64,
    radioViniloRoto: 0.62,
    anchoCable: 1.15,
    radioNota: 0.48,
  },

  controles: {
    umbralDeslizamientoPx: 26,
  },

  colores: {
    cieloFondo: 0xe6f4ff,
    niebla: 0xeaf6ff,
    pentagramaLinea: 0x4b7ea8,
    pentagramaActivo: 0x0284c7,
    pentagramaBanda: 0xffffff,
    tintaOscura: 0x102a43,
    tintaSuave: 0x334e68,
    blanco: 0xffffff,
    azulClaro: 0xbae6fd,
    azulAcento: 0x0284c7,
    mandarina: 0xf97316,
    rosaFlor: 0xf472b6,
    rosaOscuro: 0xdb2777,
    peligro: 0xdc2626,
    chispa: 0xfacc15,
    nota: 0x0369a1,
    metaDorado: 0xeab308,
  },
};

export function obtenerYLinea(indiceLinea) {
  const centro = (CONFIG.escenario.lineasPentagrama - 1) * 0.5;
  return (centro - indiceLinea) * CONFIG.escenario.espacioEntreLineas;
}
