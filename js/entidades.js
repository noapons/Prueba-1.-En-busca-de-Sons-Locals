import * as THREE from 'three';
import { CONFIG, obtenerYLinea } from './config.js';
import { audio } from './audio.js';

export const TIPOS_ENTIDAD = Object.freeze({
  DISCO: 'disco',
  NOTA: 'nota',
  CABLE_ROTO: 'cableRoto',
  VINILO_ROTO: 'viniloRoto',
});

export function crearEntidadesNivel3D(scene) {
  const grupoEntidades = new THREE.Group();
  scene.add(grupoEntidades);

  const materiales = crearMaterialesCompartidos();
  const entidades = generarDisposicionEntidades();

  for (const entidad of entidades) {
    const mesh = crearMeshEntidad(entidad, materiales);
    mesh.position.set(entidad.xMundo, entidad.y, 0);
    entidad.mesh = mesh;
    grupoEntidades.add(mesh);
  }

  function actualizar(tiempo) {
    for (const e of entidades) {
      if (e.procesada || !e.mesh) continue;
      if (e.tipo === TIPOS_ENTIDAD.DISCO) {
        e.mesh.rotation.y = tiempo * 2.2 + e.numero;
        e.mesh.position.y = e.y + Math.sin(tiempo * 3.5 + e.numero) * 0.1;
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
    grupoEntidades.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    Object.values(materiales).forEach((m) => m.dispose());
  }

  return { entidades, actualizar, destruir };
}

export function generarDisposicionEntidades() {
  const entidades = [];
  const inicio = CONFIG.entidades.margenInicio;
  const fin = CONFIG.nivel.distanciaMeta - CONFIG.entidades.margenAntesMeta;
  const tramo = fin - inicio;

  // 1. Exactamente 8 discos enteros de Sanspok bien repartidos
  const totalDiscos = CONFIG.nivel.totalDiscos;
  const lineasDiscos = [1, 3, 0, 4, 2, 0, 3, 1];
  for (let i = 0; i < totalDiscos; i++) {
    const fraccion = (i + 0.55) / totalDiscos;
    const xMundo = Number((inicio + tramo * fraccion).toFixed(2));
    const linea = lineasDiscos[i % lineasDiscos.length];
    entidades.push({
      id: `disco-${i + 1}`,
      tipo: TIPOS_ENTIDAD.DISCO,
      numero: i + 1,
      xMundo,
      linea,
      y: obtenerYLinea(linea),
      procesada: false,
      mesh: null,
    });
  }

  const hayConflicto = (xMundo, linea) => {
    for (const e of entidades) {
      if (Math.abs(e.xMundo - xMundo) < 3.2 && e.linea === linea) {
        return true;
      }
      if (e.tipo === TIPOS_ENTIDAD.DISCO && Math.abs(e.xMundo - xMundo) < 3.6) {
        return true;
      }
    }
    const lineasOcupadas = new Set();
    for (const e of entidades) {
      if (
        (e.tipo === TIPOS_ENTIDAD.CABLE_ROTO || e.tipo === TIPOS_ENTIDAD.VINILO_ROTO) &&
        Math.abs(e.xMundo - xMundo) < 4.2
      ) {
        lineasOcupadas.add(e.linea);
      }
    }
    return lineasOcupadas.size >= 3;
  };

  // 2. Cables rotos (−1 vida)
  const totalCables = CONFIG.entidades.cantidadCablesRotos;
  for (let i = 0; i < totalCables; i++) {
    const xBase = inicio + 5.2 + ((tramo - 7) * i) / totalCables;
    const lineaBase = (i * 2 + 1) % CONFIG.escenario.lineasPentagrama;
    let lineaElegida = lineaBase;
    for (let intento = 0; intento < 5; intento++) {
      const cand = (lineaBase + intento) % CONFIG.escenario.lineasPentagrama;
      if (!hayConflicto(xBase, cand)) {
        lineaElegida = cand;
        break;
      }
    }
    if (!hayConflicto(xBase, lineaElegida)) {
      entidades.push({
        id: `cable-${i + 1}`,
        tipo: TIPOS_ENTIDAD.CABLE_ROTO,
        xMundo: Number(xBase.toFixed(2)),
        linea: lineaElegida,
        y: obtenerYLinea(lineaElegida),
        procesada: false,
        mesh: null,
      });
    }
  }

  // 3. Vinilos rotos (−1 disco recogido si hay alguno)
  const totalVinilos = CONFIG.entidades.cantidadVinilosRotos;
  for (let i = 0; i < totalVinilos; i++) {
    const xBase = inicio + 9.5 + ((tramo - 13) * i) / totalVinilos;
    const lineaBase = (i * 3 + 2) % CONFIG.escenario.lineasPentagrama;
    let lineaElegida = lineaBase;
    for (let intento = 0; intento < 5; intento++) {
      const cand = (lineaBase + intento) % CONFIG.escenario.lineasPentagrama;
      if (!hayConflicto(xBase, cand)) {
        lineaElegida = cand;
        break;
      }
    }
    if (!hayConflicto(xBase, lineaElegida)) {
      entidades.push({
        id: `vinilo-${i + 1}`,
        tipo: TIPOS_ENTIDAD.VINILO_ROTO,
        xMundo: Number(xBase.toFixed(2)),
        linea: lineaElegida,
        y: obtenerYLinea(lineaElegida),
        procesada: false,
        mesh: null,
      });
    }
  }

  // 4. Notas musicales (+1 punto; cada 10 puntos recupera 1 vida si < 3)
  const totalNotas = CONFIG.entidades.cantidadNotas;
  let colocadas = 0;
  let paso = 0;
  while (colocadas < totalNotas && paso < totalNotas * 4) {
    const xMundo = Number(
      (inicio - 2.4 + ((tramo + 4.4) * (paso + 0.35)) / (totalNotas * 1.4)).toFixed(2)
    );
    const linea = (paso % 2 === 0 ? paso : paso + 2) % CONFIG.escenario.lineasPentagrama;
    let libre = true;
    for (const e of entidades) {
      if (Math.abs(e.xMundo - xMundo) < 2.6 && e.linea === linea) {
        libre = false;
        break;
      }
    }
    if (libre && xMundo < fin + 4) {
      entidades.push({
        id: `nota-${colocadas + 1}`,
        tipo: TIPOS_ENTIDAD.NOTA,
        xMundo,
        linea,
        y: obtenerYLinea(linea),
        procesada: false,
        mesh: null,
      });
      colocadas++;
    }
    paso++;
  }

  return entidades;
}

export function comprobarColisiones(entidades, jugador, estado, onAviso) {
  const rxJugador = CONFIG.jugador.radioColisionX;
  const ryJugador = CONFIG.jugador.radioColisionY;

  for (const entidad of entidades) {
    if (entidad.procesada) continue;

    const dx = Math.abs(entidad.xMundo - estado.distanciaRecorrida);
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
      // Cada choque cuenta una sola vez
      entidad.procesada = true;
      if (entidad.mesh) {
        entidad.mesh.visible = false;
      }
      aplicarEfectoColision(entidad, jugador, estado, onAviso);
    }
  }
}

function aplicarEfectoColision(entidad, jugador, estado, onAviso) {
  switch (entidad.tipo) {
    case TIPOS_ENTIDAD.NOTA: {
      estado.puntos += CONFIG.reglas.puntosPorNota;
      audio.recogerNota(estado.puntos);
      onAviso?.('+1', '#0369a1');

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
      estado.discos = Math.min(CONFIG.nivel.totalDiscos, estado.discos + 1);
      audio.recogerDisco();
      onAviso?.(`Disco ${estado.discos}/${CONFIG.nivel.totalDiscos}`, '#f97316');
      break;
    }

    case TIPOS_ENTIDAD.CABLE_ROTO: {
      estado.vidas = Math.max(0, estado.vidas - CONFIG.reglas.danoCableRoto);
      jugador.tiempoParpadeoHerida = CONFIG.jugador.duracionParpadeoHerida;
      audio.golpeCable();
      onAviso?.('-1 Vida', '#dc2626');
      break;
    }

    case TIPOS_ENTIDAD.VINILO_ROTO: {
      if (estado.discos > 0) {
        estado.discos = Math.max(0, estado.discos - CONFIG.reglas.perdidaDiscoViniloRoto);
        onAviso?.('-1 Disco', '#dc2626');
      } else {
        onAviso?.('Sin discos', '#334e68');
      }
      audio.golpeVinilo();
      break;
    }
  }
}

function crearMaterialesCompartidos() {
  return {
    viniloOscuro: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.25,
      metalness: 0.45,
      flatShading: true,
    }),
    galletaAzul: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.3,
      metalness: 0.2,
      flatShading: true,
    }),
    haloDisco: new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    }),
    notaAzul: new THREE.MeshStandardMaterial({
      color: CONFIG.colores.nota,
      roughness: 0.3,
      metalness: 0.2,
      flatShading: true,
    }),
    cableOscuro: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.2,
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
      emissiveIntensity: 0.45,
      roughness: 0.3,
      flatShading: true,
    }),
    viniloRoto: new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.45,
      metalness: 0.25,
      flatShading: true,
    }),
    alertaRoja: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.4,
      flatShading: true,
    }),
  };
}

function crearMeshEntidad(entidad, mat) {
  const g = new THREE.Group();

  switch (entidad.tipo) {
    case TIPOS_ENTIDAD.DISCO: {
      const r = CONFIG.entidades.radioDisco;
      const disco = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, 0.14, 14),
        mat.viniloOscuro
      );
      disco.rotation.x = Math.PI / 2;
      disco.castShadow = true;
      g.add(disco);

      const galleta = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.38, r * 0.38, 0.17, 10),
        mat.galletaAzul
      );
      galleta.rotation.x = Math.PI / 2;
      g.add(galleta);

      const halo = new THREE.Mesh(new THREE.RingGeometry(r + 0.08, r + 0.2, 16), mat.haloDisco);
      g.add(halo);
      break;
    }

    case TIPOS_ENTIDAD.NOTA: {
      const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), mat.notaAzul);
      cabeza.scale.set(1.25, 0.9, 0.8);
      cabeza.position.set(-0.1, -0.18, 0);
      cabeza.rotation.z = 0.35;
      cabeza.castShadow = true;
      g.add(cabeza);

      const plica = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.78, 6), mat.notaAzul);
      plica.position.set(0.16, 0.18, 0);
      g.add(plica);

      const corchete = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 5), mat.notaAzul);
      corchete.position.set(0.3, 0.42, 0);
      corchete.rotation.z = -1.1;
      g.add(corchete);
      break;
    }

    case TIPOS_ENTIDAD.CABLE_ROTO: {
      const izq = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.56, 7),
        mat.cableOscuro
      );
      izq.rotation.z = Math.PI / 2 + 0.18;
      izq.position.set(-0.34, 0.05, 0);
      izq.castShadow = true;
      g.add(izq);

      const der = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.56, 7),
        mat.cableOscuro
      );
      der.rotation.z = Math.PI / 2 - 0.18;
      der.position.set(0.34, -0.05, 0);
      der.castShadow = true;
      g.add(der);

      for (const sx of [-0.12, 0.12]) {
        const hilo = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 4), mat.cobre);
        hilo.rotation.z = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
        hilo.position.set(sx, 0, 0);
        g.add(hilo);
      }

      const chispa = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat.chispa);
      g.add(chispa);
      g.userData.chispa = chispa;
      break;
    }

    case TIPOS_ENTIDAD.VINILO_ROTO: {
      const r = CONFIG.entidades.radioViniloRoto;
      const mitadIzq = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, 0.12, 10, 1, false, 0.25, Math.PI - 0.3),
        mat.viniloRoto
      );
      mitadIzq.rotation.x = Math.PI / 2;
      mitadIzq.position.set(-0.1, 0.08, 0);
      mitadIzq.rotation.z = 0.2;
      mitadIzq.castShadow = true;
      g.add(mitadIzq);

      const mitadDer = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, 0.12, 10, 1, false, Math.PI + 0.3, Math.PI - 0.3),
        mat.viniloRoto
      );
      mitadDer.rotation.x = Math.PI / 2;
      mitadDer.position.set(0.1, -0.08, 0);
      mitadDer.rotation.z = -0.2;
      mitadDer.castShadow = true;
      g.add(mitadDer);

      const grieta = new THREE.Mesh(new THREE.BoxGeometry(0.1, r * 1.9, 0.16), mat.alertaRoja);
      grieta.rotation.z = -0.65;
      g.add(grieta);
      break;
    }
  }

  return g;
}
