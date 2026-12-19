import * as THREE from 'three';
import { CONFIG, obtenerYLinea } from './config.js';
import { audio } from './audio.js';

export const TIPOS_ENTIDAD = Object.freeze({
  DISCO: 'disco',
  NOTA: 'nota',
  CABLE_ROTO: 'cableRoto',
  VINILO_ROTO: 'viniloRoto',
});

export function crearEntidadesNivel3D(scene, nivelConfig) {
  const grupoEntidades = new THREE.Group();
  scene.add(grupoEntidades);

  const materiales = crearMaterialesCompartidos(nivelConfig);
  const geometrias = crearGeometriasCompartidas();
  const entidades = [];

  let siguienteX = CONFIG.entidades.margenInicio;
  let siguienteDiscoX = CONFIG.entidades.margenInicio + 10;
  let discosGenerados = 0;
  let pasoIndice = 0;
  let lineaCorredorSeguro = CONFIG.jugador.lineaInicial;
  const totalLineas = CONFIG.escenario.lineasPentagrama;
  const pasoBase = nivelConfig.pasoGeneracion || CONFIG.entidades.pasoGeneracion;

  function agregarEntidad(tipo, xMundo, linea, extra = {}) {
    const entidad = {
      id: `${tipo}-${nivelConfig.numero}-${pasoIndice}-${linea}`,
      tipo,
      xMundo: Number(xMundo.toFixed(2)),
      linea,
      y: obtenerYLinea(linea),
      procesada: false,
      mesh: null,
      ...extra,
    };
    const mesh = crearMeshEntidad(entidad, geometrias, materiales);
    mesh.position.set(entidad.xMundo, entidad.y, 0);
    entidad.mesh = mesh;
    grupoEntidades.add(mesh);
    entidades.push(entidad);
  }

  function elegirLineaObstaculo(lineasBloqueadas, lineaProtegida) {
    const candidatas = [];
    for (let l = 0; l < totalLineas; l++) {
      if (!lineasBloqueadas.has(l) && l !== lineaProtegida) {
        candidatas.push(l);
      }
    }
    if (candidatas.length === 0) return -1;
    return candidatas[Math.floor(Math.random() * candidatas.length)];
  }

  function generarTramoHasta(xLimite) {
    while (siguienteX <= xLimite) {
      const lineasOcupadas = new Set();

      // Progreso dentro del nivel (0..1) según distancia avanzada y discos generados
      const progDistancia = Math.min(
        1,
        Math.max(0, (siguienteX - CONFIG.entidades.margenInicio) / 135)
      );
      const progDiscos = Math.min(1, discosGenerados / Math.max(1, nivelConfig.totalDiscos));
      const factorProgreso = Math.min(1, progDistancia * 0.55 + progDiscos * 0.45);
      const bonusDensidad = factorProgreso * (nivelConfig.incrementoDensidadPorProgreso || 0);

      // Mantener siempre un corredor seguro alcanzable (máx. ±1 línea respecto al paso anterior)
      const desplazamientoCorredor = Math.floor(Math.random() * 3) - 1;
      lineaCorredorSeguro = Math.max(
        0,
        Math.min(totalLineas - 1, lineaCorredorSeguro + desplazamientoCorredor)
      );

      if (siguienteX >= siguienteDiscoX) {
        discosGenerados++;
        const lineaDisco =
          (discosGenerados * 2 + nivelConfig.numero + Math.floor(Math.random() * 2)) %
          totalLineas;
        agregarEntidad(TIPOS_ENTIDAD.DISCO, siguienteX, lineaDisco, {
          numero: discosGenerados,
        });
        lineasOcupadas.add(lineaDisco);

        // Obstáculo acompañante en otra línea para exigir esquiva incluso al buscar discos
        const probObsDisco = Math.min(
          0.92,
          (nivelConfig.probabilidadObstaculoConDisco || 0.45) + bonusDensidad * 0.5
        );
        if (Math.random() < probObsDisco) {
          const lineaObs = elegirLineaObstaculo(lineasOcupadas, lineaCorredorSeguro);
          if (lineaObs !== -1) {
            const tipoObs =
              Math.random() < 0.62 ? TIPOS_ENTIDAD.CABLE_ROTO : TIPOS_ENTIDAD.VINILO_ROTO;
            agregarEntidad(tipoObs, siguienteX + 0.45, lineaObs);
            lineasOcupadas.add(lineaObs);
          }
        }

        // Nota de acompañamiento en otra línea libre
        if (Math.random() < 0.78) {
          const lineaNota = elegirLineaObstaculo(lineasOcupadas, -1);
          if (lineaNota !== -1) {
            agregarEntidad(TIPOS_ENTIDAD.NOTA, siguienteX + 1.25, lineaNota);
          }
        }

        siguienteDiscoX = siguienteX + nivelConfig.separacionDiscos;
      } else {
        const maxObstaculosActual =
          factorProgreso > 0.55
            ? nivelConfig.maxObstaculosFinal || nivelConfig.maxObstaculosPorPaso || 3
            : nivelConfig.maxObstaculosPorPaso || 2;

        let peligrosEnPaso = 0;
        const probCable = Math.min(0.92, nivelConfig.probabilidadCable + bonusDensidad);
        const probVinilo = Math.min(0.84, nivelConfig.probabilidadVinilo + bonusDensidad);
        const probExtra = Math.min(
          0.88,
          (nivelConfig.probabilidadObstaculoExtra || 0.35) + bonusDensidad
        );

        if (Math.random() < probCable) {
          const lineaCable = elegirLineaObstaculo(lineasOcupadas, lineaCorredorSeguro);
          if (lineaCable !== -1) {
            agregarEntidad(TIPOS_ENTIDAD.CABLE_ROTO, siguienteX, lineaCable);
            lineasOcupadas.add(lineaCable);
            peligrosEnPaso++;
          }
        }

        if (
          peligrosEnPaso < maxObstaculosActual &&
          Math.random() < probVinilo &&
          Math.abs(siguienteX - siguienteDiscoX) > 2.1
        ) {
          const lineaVinilo = elegirLineaObstaculo(lineasOcupadas, lineaCorredorSeguro);
          if (lineaVinilo !== -1) {
            agregarEntidad(TIPOS_ENTIDAD.VINILO_ROTO, siguienteX + 0.35, lineaVinilo);
            lineasOcupadas.add(lineaVinilo);
            peligrosEnPaso++;
          }
        }

        // Tercer (o segundo) obstáculo adicional para aumentar la presión progresiva
        if (
          peligrosEnPaso < maxObstaculosActual &&
          lineasOcupadas.size < totalLineas - 2 &&
          Math.random() < probExtra
        ) {
          const lineaExtra = elegirLineaObstaculo(lineasOcupadas, lineaCorredorSeguro);
          if (lineaExtra !== -1) {
            const tipoExtra =
              Math.random() < 0.65 ? TIPOS_ENTIDAD.CABLE_ROTO : TIPOS_ENTIDAD.VINILO_ROTO;
            agregarEntidad(tipoExtra, siguienteX + 0.65, lineaExtra);
            lineasOcupadas.add(lineaExtra);
            peligrosEnPaso++;
          }
        }

        // Notas musicales en líneas libres para puntuar y recuperar vidas
        if (Math.random() < nivelConfig.probabilidadNota) {
          const lineaNota = elegirLineaObstaculo(lineasOcupadas, -1);
          if (lineaNota !== -1) {
            agregarEntidad(TIPOS_ENTIDAD.NOTA, siguienteX + 0.9, lineaNota);
          }
        }
      }

      // Reducir ligeramente la separación conforme sube el progreso dentro del nivel
      const factorPaso = 1 - factorProgreso * 0.08;
      pasoIndice++;
      siguienteX += pasoBase * factorPaso;
    }
  }

  // Generar tramo inicial visible
  generarTramoHasta(CONFIG.entidades.horizonteGeneracion);

  function actualizar(tiempo, distanciaRecorrida) {
    generarTramoHasta(distanciaRecorrida + CONFIG.entidades.horizonteGeneracion);

    const limiteAtras = distanciaRecorrida - CONFIG.entidades.margenLimpiezaAtras;
    for (let i = entidades.length - 1; i >= 0; i--) {
      const e = entidades[i];
      if (e.xMundo < limiteAtras) {
        if (e.mesh) {
          grupoEntidades.remove(e.mesh);
        }
        entidades.splice(i, 1);
        continue;
      }

      if (e.procesada || !e.mesh) continue;
      if (e.tipo === TIPOS_ENTIDAD.DISCO) {
        e.mesh.rotation.y = tiempo * 2.2 + (e.numero || 1);
        e.mesh.position.y = e.y + Math.sin(tiempo * 3.5 + (e.numero || 1)) * 0.1;
      } else if (e.tipo === TIPOS_ENTIDAD.NOTA) {
        e.mesh.rotation.y = Math.sin(tiempo * 2.4 + e.xMundo) * 0.35;
        e.mesh.position.y = e.y + Math.sin(tiempo * 3.2 + e.xMundo) * 0.08;
      } else if (e.tipo === TIPOS_ENTIDAD.CABLE_ROTO) {
        const chispa = e.mesh.userData.chispa;
        if (chispa) {
          chispa.rotation.z = tiempo * 8;
          const s = 0.85 + Math.sin(tiempo * 18 + e.xMundo) * 0.25;
          chispa.scale.setScalar(s);
        }
      } else if (e.tipo === TIPOS_ENTIDAD.VINILO_ROTO) {
        e.mesh.rotation.z = Math.sin(tiempo * 2.6 + e.xMundo) * 0.14;
      }
    }
  }

  function destruir() {
    scene.remove(grupoEntidades);
    entidades.length = 0;
    Object.values(geometrias).forEach((geo) => geo.dispose());
    Object.values(materiales).forEach((m) => m.dispose());
  }

  return { entidades, actualizar, destruir };
}

export function comprobarColisiones(
  entidades,
  jugador,
  estado,
  nivelConfig,
  onAviso,
  distanciaAnterior = estado.distanciaRecorrida
) {
  const rxJugador = CONFIG.jugador.radioColisionX;
  const ryJugador = CONFIG.jugador.radioColisionY;
  const xMin = Math.min(distanciaAnterior, estado.distanciaRecorrida);
  const xMax = Math.max(distanciaAnterior, estado.distanciaRecorrida);

  for (const entidad of entidades) {
    if (entidad.procesada) continue;

    const xMasCercano = Math.max(xMin, Math.min(xMax, entidad.xMundo));
    const dx = Math.abs(entidad.xMundo - xMasCercano);
    const dy = Math.abs(entidad.y - jugador.yActual);

    let radioX = 0.85;
    let radioY = 0.72;

    if (entidad.tipo === TIPOS_ENTIDAD.DISCO) {
      radioX = CONFIG.entidades.radioDisco + rxJugador * 0.75;
      radioY = 0.78;
    } else if (entidad.tipo === TIPOS_ENTIDAD.NOTA) {
      radioX = CONFIG.entidades.radioNota + rxJugador * 0.75;
      radioY = 0.72;
    } else if (entidad.tipo === TIPOS_ENTIDAD.CABLE_ROTO) {
      radioX = CONFIG.entidades.anchoCable * 0.48 + rxJugador * 0.55;
      radioY = Math.min(ryJugador, 0.65);
    } else if (entidad.tipo === TIPOS_ENTIDAD.VINILO_ROTO) {
      radioX = CONFIG.entidades.radioViniloRoto + rxJugador * 0.55;
      radioY = Math.min(ryJugador, 0.65);
    }

    if (dx <= radioX && dy <= radioY) {
      entidad.procesada = true;
      if (entidad.mesh) {
        entidad.mesh.visible = false;
      }
      aplicarEfectoColision(entidad, jugador, estado, nivelConfig, onAviso);
    }
  }
}

function aplicarEfectoColision(entidad, jugador, estado, nivelConfig, onAviso) {
  switch (entidad.tipo) {
    case TIPOS_ENTIDAD.NOTA: {
      estado.puntos += CONFIG.reglas.puntosPorNota;
      audio.recogerNota(estado.puntos);
      const colorNotaHex = `#${nivelConfig.coloresEscena.notaColor.toString(16).padStart(6, '0')}`;
      onAviso?.('+1', colorNotaHex);

      if (
        estado.puntos % CONFIG.reglas.puntosParaRecuperarVida === 0 &&
        estado.vidas < CONFIG.jugador.vidasMaximas
      ) {
        estado.vidas = Math.min(CONFIG.jugador.vidasMaximas, estado.vidas + 1);
        jugador.tiempoDestelloCuracion = CONFIG.jugador.duracionDestelloCuracion;
        audio.recuperarVida();
        onAviso?.('+1 Vida', '#0284c7');
      }
      break;
    }

    case TIPOS_ENTIDAD.DISCO: {
      estado.discos = Math.min(nivelConfig.totalDiscos, estado.discos + 1);
      audio.recogerDisco();
      onAviso?.(`Disco ${estado.discos}/${nivelConfig.totalDiscos}`, '#f97316');
      break;
    }

    case TIPOS_ENTIDAD.CABLE_ROTO: {
      estado.vidas = Math.max(0, estado.vidas - CONFIG.reglas.danoCableRoto);
      jugador.tiempoParpadeoHerida = CONFIG.jugador.duracionParpadeoHerida;
      if (estado.vidas > 0) {
        audio.golpeCable(false);
      }
      onAviso?.('-1 Vida', '#dc2626');
      break;
    }

    case TIPOS_ENTIDAD.VINILO_ROTO: {
      if (estado.discos > 0) {
        estado.discos = Math.max(0, estado.discos - CONFIG.reglas.perdidaDiscoViniloRoto);
        onAviso?.('-1 Disco', '#dc2626');
      } else {
        onAviso?.('Sin discos', '#64748b');
      }
      audio.golpeVinilo();
      break;
    }
  }
}

function crearGeometriasCompartidas() {
  const rDisco = CONFIG.entidades.radioDisco;
  const rVinilo = CONFIG.entidades.radioViniloRoto;

  const discoCuerpo = new THREE.CylinderGeometry(rDisco, rDisco, 0.14, 14);
  discoCuerpo.rotateX(Math.PI / 2);

  const discoGalleta = new THREE.CylinderGeometry(rDisco * 0.38, rDisco * 0.38, 0.17, 10);
  discoGalleta.rotateX(Math.PI / 2);

  const viniloIzq = new THREE.CylinderGeometry(
    rVinilo,
    rVinilo,
    0.12,
    10,
    1,
    false,
    0.25,
    Math.PI - 0.3
  );
  viniloIzq.rotateX(Math.PI / 2);

  const viniloDer = new THREE.CylinderGeometry(
    rVinilo,
    rVinilo,
    0.12,
    10,
    1,
    false,
    Math.PI + 0.3,
    Math.PI - 0.3
  );
  viniloDer.rotateX(Math.PI / 2);

  return {
    discoCuerpo,
    discoGalleta,
    discoHalo: new THREE.RingGeometry(rDisco + 0.08, rDisco + 0.2, 16),
    notaCabeza: new THREE.SphereGeometry(0.28, 8, 6),
    notaPlica: new THREE.CylinderGeometry(0.055, 0.055, 0.78, 6),
    notaCorchete: new THREE.ConeGeometry(0.14, 0.38, 5),
    cableTramo: new THREE.CylinderGeometry(0.11, 0.11, 0.56, 7),
    cableHilo: new THREE.ConeGeometry(0.05, 0.18, 4),
    cableChispa: new THREE.OctahedronGeometry(0.24, 0),
    viniloIzq,
    viniloDer,
    viniloGrieta: new THREE.BoxGeometry(0.1, rVinilo * 1.9, 0.16),
  };
}

function crearMaterialesCompartidos(nivelConfig) {
  const c = nivelConfig.coloresEscena;
  const esOscuro = nivelConfig.tema === 'pirata';

  return {
    viniloOscuro: new THREE.MeshStandardMaterial({
      color: esOscuro ? 0x334155 : 0x0f172a,
      roughness: 0.25,
      metalness: 0.45,
      flatShading: true,
    }),
    galletaDisco: new THREE.MeshStandardMaterial({
      color: c.discoGalleta,
      roughness: 0.3,
      metalness: 0.2,
      flatShading: true,
    }),
    haloDisco: new THREE.MeshBasicMaterial({
      color: c.discoHalo,
      transparent: true,
      opacity: esOscuro ? 0.72 : 0.45,
      side: THREE.DoubleSide,
    }),
    notaColor: new THREE.MeshStandardMaterial({
      color: c.notaColor,
      emissive: c.notaColor,
      emissiveIntensity: esOscuro ? 0.34 : 0.14,
      roughness: 0.28,
      metalness: 0.16,
      flatShading: true,
    }),
    cableOscuro: new THREE.MeshStandardMaterial({
      color: esOscuro ? 0x94a3b8 : 0x1e293b,
      roughness: 0.6,
      metalness: 0.3,
      flatShading: true,
    }),
    cobre: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.3,
      metalness: 0.8,
      flatShading: true,
    }),
    chispa: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xef4444,
      emissiveIntensity: 0.55,
      roughness: 0.3,
      flatShading: true,
    }),
    viniloRoto: new THREE.MeshStandardMaterial({
      color: esOscuro ? 0x475569 : 0x1f2937,
      roughness: 0.45,
      metalness: 0.25,
      flatShading: true,
    }),
    alertaRoja: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      flatShading: true,
    }),
  };
}

function crearMeshEntidad(entidad, geo, mat) {
  const g = new THREE.Group();

  switch (entidad.tipo) {
    case TIPOS_ENTIDAD.DISCO: {
      const disco = new THREE.Mesh(geo.discoCuerpo, mat.viniloOscuro);
      disco.castShadow = true;
      g.add(disco);
      g.add(new THREE.Mesh(geo.discoGalleta, mat.galletaDisco));
      g.add(new THREE.Mesh(geo.discoHalo, mat.haloDisco));
      break;
    }

    case TIPOS_ENTIDAD.NOTA: {
      const cabeza = new THREE.Mesh(geo.notaCabeza, mat.notaColor);
      cabeza.scale.set(1.25, 0.9, 0.8);
      cabeza.position.set(-0.1, -0.18, 0);
      cabeza.rotation.z = 0.35;
      cabeza.castShadow = true;
      g.add(cabeza);

      const plica = new THREE.Mesh(geo.notaPlica, mat.notaColor);
      plica.position.set(0.16, 0.18, 0);
      g.add(plica);

      const corchete = new THREE.Mesh(geo.notaCorchete, mat.notaColor);
      corchete.position.set(0.3, 0.42, 0);
      corchete.rotation.z = -1.1;
      g.add(corchete);
      break;
    }

    case TIPOS_ENTIDAD.CABLE_ROTO: {
      const izq = new THREE.Mesh(geo.cableTramo, mat.cableOscuro);
      izq.rotation.z = Math.PI / 2 + 0.18;
      izq.position.set(-0.34, 0.05, 0);
      izq.castShadow = true;
      g.add(izq);

      const der = new THREE.Mesh(geo.cableTramo, mat.cableOscuro);
      der.rotation.z = Math.PI / 2 - 0.18;
      der.position.set(0.34, -0.05, 0);
      der.castShadow = true;
      g.add(der);

      for (const sx of [-0.12, 0.12]) {
        const hilo = new THREE.Mesh(geo.cableHilo, mat.cobre);
        hilo.rotation.z = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
        hilo.position.set(sx, 0, 0);
        g.add(hilo);
      }

      const chispa = new THREE.Mesh(geo.cableChispa, mat.chispa);
      g.add(chispa);
      g.userData.chispa = chispa;
      break;
    }

    case TIPOS_ENTIDAD.VINILO_ROTO: {
      const mitadIzq = new THREE.Mesh(geo.viniloIzq, mat.viniloRoto);
      mitadIzq.position.set(-0.1, 0.08, 0);
      mitadIzq.rotation.z = 0.2;
      mitadIzq.castShadow = true;
      g.add(mitadIzq);

      const mitadDer = new THREE.Mesh(geo.viniloDer, mat.viniloRoto);
      mitadDer.position.set(0.1, -0.08, 0);
      mitadDer.rotation.z = -0.2;
      mitadDer.castShadow = true;
      g.add(mitadDer);

      const grieta = new THREE.Mesh(geo.viniloGrieta, mat.alertaRoja);
      grieta.rotation.z = -0.65;
      g.add(grieta);
      break;
    }
  }

  return g;
}
