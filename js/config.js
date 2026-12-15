export const NIVELES = [
  {
    id: 'odisea-funkypunk',
    numero: 1,
    titulo: 'Odisea Funkypunk',
    artista: 'Sanspok',
    procedencia: 'Vila-real',
    cancion: 'Flowers In My Cheeks',
    tema: 'alicia',
    lemaEscenario: 'Arriba el capital, abajo las flores',
    presentacion:
      '¡Hola! Somos el equipo de Sons Locals. Empezamos en Vila-real con Sanspok y su álbum «Odisea Funkypunk». El pentagrama no termina hasta que consigas los 8 discos.',
    consejoEnJuego:
      'Consejo de Sons Locals: el pentagrama es infinito; recoge los 8 discos para ganar mientras aumenta la velocidad.',
    totalDiscos: 8,
    velocidadInicial: 5.5,
    velocidadMaxima: 11.8,
    incrementoPorDistancia: 0.0085,
    incrementoPorDisco: 0.36,
    separacionDiscos: 32,
    probabilidadNota: 0.62,
    probabilidadCable: 0.36,
    probabilidadVinilo: 0.25,
    coloresEscena: {
      cieloFondo: 0xe6f4ff,
      niebla: 0xeaf6ff,
      luzHemiCielo: 0xeef8ff,
      luzHemiSuelo: 0x93c5fd,
      luzPrincipal: 0xfffbeb,
      luzPrincipalIntensidad: 1.45,
      luzContra: 0xdbeafe,
      pentagramaBanda: 0xffffff,
      pentagramaOpacidad: 0.85,
      pentagramaLinea: 0x4b7ea8,
      pentagramaActivo: 0x0284c7,
      compas: 0x93c5fd,
      discoHalo: 0x7dd3fc,
      discoGalleta: 0x38bdf8,
      notaColor: 0x0369a1,
    },
  },
  {
    id: 'historias-de-verano',
    numero: 2,
    titulo: 'Historias de verano',
    artista: 'Andy Bby',
    procedencia: 'Burriana',
    cancion: 'FAVOS SONGS',
    tema: 'verano',
    lemaEscenario: 'Costa mediterránea · Burriana',
    presentacion:
      '¡Siguiente parada, Burriana! Te presentamos a Andy Bby y «Historias de verano». Avanza por el pentagrama infinito y reúne los 7 discos de su álbum.',
    consejoEnJuego:
      'Equipo Sons Locals: cada disco que recoges acelera el pentagrama. ¡Evita los vinilos rotos para no perder ninguno!',
    totalDiscos: 7,
    velocidadInicial: 6.1,
    velocidadMaxima: 12.6,
    incrementoPorDistancia: 0.0095,
    incrementoPorDisco: 0.42,
    separacionDiscos: 34,
    probabilidadNota: 0.6,
    probabilidadCable: 0.39,
    probabilidadVinilo: 0.28,
    coloresEscena: {
      cieloFondo: 0xdff7fa,
      niebla: 0xe6fbff,
      luzHemiCielo: 0xfffbeb,
      luzHemiSuelo: 0x2dd4bf,
      luzPrincipal: 0xfff3c4,
      luzPrincipalIntensidad: 1.55,
      luzContra: 0x7dd3fc,
      pentagramaBanda: 0xfffef7,
      pentagramaOpacidad: 0.84,
      pentagramaLinea: 0x0e7490,
      pentagramaActivo: 0xf97316,
      compas: 0x5eead4,
      discoHalo: 0x2dd4bf,
      discoGalleta: 0xfb7185,
      notaColor: 0x0f766e,
    },
  },
  {
    id: 'la-garra-del-diablo',
    numero: 3,
    titulo: 'La garra del diablo',
    artista: 'Linòpia',
    procedencia: 'Castellón',
    cancion: 'La garra del diablo',
    tema: 'pirata',
    lemaEscenario: 'Barco pirata · Heavy Metal',
    presentacion:
      'Último desafío en Castellón: el grupo de heavy metal Linòpia con «La garra del diablo». Sobrevive al pentagrama infinito hasta conseguir sus 4 discos.',
    consejoEnJuego:
      'Equipo Sons Locals: estás en el tramo final con Linòpia. Consigue 4 discos manteniendo tus vidas.',
    totalDiscos: 4,
    velocidadInicial: 6.7,
    velocidadMaxima: 13.4,
    incrementoPorDistancia: 0.011,
    incrementoPorDisco: 0.55,
    separacionDiscos: 38,
    probabilidadNota: 0.58,
    probabilidadCable: 0.43,
    probabilidadVinilo: 0.31,
    coloresEscena: {
      cieloFondo: 0x11131d,
      niebla: 0x151824,
      luzHemiCielo: 0x94a3b8,
      luzHemiSuelo: 0x450a0a,
      luzPrincipal: 0xf8fafc,
      luzPrincipalIntensidad: 1.4,
      luzContra: 0xef4444,
      pentagramaBanda: 0x1e2433,
      pentagramaOpacidad: 0.86,
      pentagramaLinea: 0xcbd5e1,
      pentagramaActivo: 0xef4444,
      compas: 0x64748b,
      discoHalo: 0xf87171,
      discoGalleta: 0xef4444,
      notaColor: 0x38bdf8,
    },
  },
];

export const CONFIG = {
  escenario: {
    lineasPentagrama: 5,
    espacioEntreLineas: 2.05,
    radioLinea: 0.055,
    separacionCompas: 12,
    fondoZ: -0.75,
    largoVentanaPentagrama: 150,
    cantidadCompasesVentana: 14,
  },

  camara: {
    fov: 38,
    desfaseX: 5.8,
    desfaseY: 0.35,
    distanciaZ: 21.5,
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
    horizonteGeneracion: 86,
    margenLimpiezaAtras: 16,
    pasoGeneracion: 4.1,
    radioDisco: 0.64,
    radioViniloRoto: 0.62,
    anchoCable: 1.15,
    radioNota: 0.48,
  },

  controles: {
    umbralDeslizamientoPx: 26,
  },

  colores: {
    tintaOscura: 0x102a43,
    tintaSuave: 0x334e68,
    blanco: 0xffffff,
    azulAcento: 0x0284c7,
    mandarina: 0xf97316,
    peligro: 0xdc2626,
    metaDorado: 0xeab308,
  },
};

export function obtenerNivelConfig(indiceNivel) {
  const idx = Math.max(0, Math.min(NIVELES.length - 1, indiceNivel));
  return NIVELES[idx];
}

export function obtenerYLinea(indiceLinea) {
  const centro = (CONFIG.escenario.lineasPentagrama - 1) * 0.5;
  return (centro - indiceLinea) * CONFIG.escenario.espacioEntreLineas;
}
