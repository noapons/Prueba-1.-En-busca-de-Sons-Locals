import * as THREE from 'three';
import { CONFIG, obtenerYLinea } from './config.js';

export function crearJugador3D(scene) {
  const lineaInicial = CONFIG.jugador.lineaInicial;
  const grupo = new THREE.Group();

  const matMandarina = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.mandarina,
    roughness: 0.48,
    metalness: 0.05,
    flatShading: true,
  });
  const matTinta = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.tintaOscura,
    roughness: 0.45,
    metalness: 0.25,
    flatShading: true,
  });
  const matBlanco = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.blanco,
    roughness: 0.35,
    metalness: 0.05,
    flatShading: true,
  });
  const matCinta = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.35,
    metalness: 0.15,
    flatShading: true,
  });
  const matMadera = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.6,
    metalness: 0.1,
    flatShading: true,
  });

  // Modelo girado ligeramente hacia la cámara para ver gafas, bigote, sombrero y bastón
  const modelo = new THREE.Group();
  modelo.rotation.y = -0.45;
  grupo.add(modelo);

  // Cuerpo/cabeza de mandarina low-poly
  const cuerpo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), matMandarina);
  cuerpo.scale.set(1.0, 0.92, 0.96);
  cuerpo.castShadow = true;
  modelo.add(cuerpo);

  // Hojita cítrica discreta
  const hoja = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.32, 5),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6, flatShading: true })
  );
  hoja.position.set(-0.28, 0.56, 0.1);
  hoja.rotation.z = 0.65;
  modelo.add(hoja);

  // Sombrero teatral (grupo animado)
  const sombrero = new THREE.Group();
  sombrero.position.set(0, 0.54, 0);
  const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 10), matTinta);
  ala.castShadow = true;
  sombrero.add(ala);
  const cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.4, 0.16, 10), matCinta);
  cinta.position.y = 0.1;
  sombrero.add(cinta);
  const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.39, 0.52, 10), matTinta);
  copa.position.y = 0.38;
  copa.castShadow = true;
  sombrero.add(copa);

  // Hoja de mandarina verde en un solo lateral del sombrero (estilo pluma de Robin Hood)
  const hojaSombrero = new THREE.Group();
  const formaHoja = new THREE.Shape();
  formaHoja.moveTo(0, 0);
  formaHoja.quadraticCurveTo(0.18, 0.16, 0.14, 0.42);
  formaHoja.quadraticCurveTo(0.08, 0.58, 0, 0.68);
  formaHoja.quadraticCurveTo(-0.08, 0.58, -0.14, 0.42);
  formaHoja.quadraticCurveTo(-0.18, 0.16, 0, 0);

  const geomHoja = new THREE.ExtrudeGeometry(formaHoja, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geomHoja.translate(0, 0, -0.014);

  const matHojaSombrero = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.42,
    metalness: 0.05,
    flatShading: true,
  });
  const matNervioHoja = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    roughness: 0.45,
    metalness: 0.0,
    flatShading: true,
  });

  const lamina = new THREE.Mesh(geomHoja, matHojaSombrero);
  lamina.castShadow = true;
  hojaSombrero.add(lamina);

  // Nervadura central fina y pequeño tallo metido en la cinta celeste
  const nervio = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.54, 0.048), matNervioHoja);
  nervio.position.y = 0.29;
  hojaSombrero.add(nervio);

  const tallo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.022, 0.11, 5),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55, flatShading: true })
  );
  tallo.position.y = -0.02;
  hojaSombrero.add(tallo);

  // Insertada en la cinta del lateral +Z para verse claramente tanto en juego como de frente
  hojaSombrero.position.set(0.02, 0.12, 0.41);
  hojaSombrero.rotation.set(0.52, 0.18, 0.34);
  sombrero.add(hojaSombrero);

  modelo.add(sombrero);

  // Gafas redondas mirando hacia +X (orientadas al frente del personaje)
  const gafas = new THREE.Group();
  gafas.position.set(0.55, 0.12, 0);
  gafas.rotation.y = Math.PI / 2;
  for (const xLente of [-0.19, 0.19]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 12), matTinta);
    aro.position.x = xLente;
    gafas.add(aro);

    const lente = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 10), matBlanco);
    lente.rotation.x = Math.PI / 2;
    lente.position.set(xLente, 0, -0.01);
    gafas.add(lente);

    const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), matTinta);
    pupila.position.set(xLente, 0, 0.03);
    gafas.add(pupila);
  }
  const puente = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.04), matTinta);
  gafas.add(puente);
  modelo.add(gafas);

  // Gran bigote teatral blanco
  const bigote = new THREE.Group();
  bigote.position.set(0.58, -0.1, 0);
  bigote.rotation.y = Math.PI / 2;
  const bigoteIzq = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.46, 6), matBlanco);
  bigoteIzq.position.set(-0.2, -0.04, 0.03);
  bigoteIzq.rotation.z = 1.15;
  bigote.add(bigoteIzq);
  const bigoteDer = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.46, 6), matBlanco);
  bigoteDer.position.set(0.2, -0.04, 0.03);
  bigoteDer.rotation.z = -1.15;
  bigote.add(bigoteDer);
  modelo.add(bigote);

  // Bastón teatral animado
  const baston = new THREE.Group();
  baston.position.set(0.22, -0.12, 0.62);
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.95, 7), matMadera);
  palo.position.y = -0.32;
  baston.add(palo);
  const empunadura = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.045, 6, 10, Math.PI),
    matMadera
  );
  empunadura.position.set(-0.12, 0.14, 0);
  baston.add(empunadura);
  modelo.add(baston);

  // Piernas y zapatos animados
  const piernaIzq = crearPierna(matTinta);
  piernaIzq.position.set(0, -0.52, -0.18);
  modelo.add(piernaIzq);

  const piernaDer = crearPierna(matTinta);
  piernaDer.position.set(0, -0.52, 0.18);
  modelo.add(piernaDer);

  // Aro de curación al recuperar vida
  const aroCuracionMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const aroCuracion = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.05, 18), aroCuracionMat);
  aroCuracion.visible = false;
  grupo.add(aroCuracion);

  grupo.position.set(0, obtenerYLinea(lineaInicial), 0);
  scene.add(grupo);

  return {
    grupo,
    modelo,
    sombrero,
    bigote,
    baston,
    piernaIzq,
    piernaDer,
    aroCuracion,
    aroCuracionMat,
    materialesCuerpo: [matMandarina, matTinta, matBlanco, matCinta, matMadera],
    lineaObjetivo: lineaInicial,
    xMundo: 0,
    yActual: obtenerYLinea(lineaInicial),
    faseAnimacion: 0,
    tiempoParpadeoHerida: 0,
    tiempoDestelloCuracion: 0,
  };
}

function crearPierna(matTinta) {
  const g = new THREE.Group();
  const pierna = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.36, 6), matTinta);
  pierna.position.y = -0.16;
  g.add(pierna);
  const zapato = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.18), matTinta);
  zapato.position.set(0.08, -0.34, 0);
  g.add(zapato);
  return g;
}

export function reiniciarJugador(jugador) {
  jugador.lineaObjetivo = CONFIG.jugador.lineaInicial;
  jugador.xMundo = 0;
  jugador.yActual = obtenerYLinea(jugador.lineaObjetivo);
  jugador.faseAnimacion = 0;
  jugador.tiempoParpadeoHerida = 0;
  jugador.tiempoDestelloCuracion = 0;
  jugador.grupo.position.set(0, jugador.yActual, 0);
  jugador.grupo.visible = true;
  jugador.aroCuracion.visible = false;
  for (const m of jugador.materialesCuerpo) {
    m.emissive?.setHex(0x000000);
  }
}

export function moverJugadorLinea(jugador, deltaLinea) {
  const nueva = Math.max(
    0,
    Math.min(CONFIG.escenario.lineasPentagrama - 1, jugador.lineaObjetivo + deltaLinea)
  );
  const cambio = nueva !== jugador.lineaObjetivo;
  jugador.lineaObjetivo = nueva;
  return cambio;
}

export function actualizarJugador3D(
  jugador,
  dt,
  distanciaRecorrida,
  velocidadActual,
  velocidadBase = 5.5
) {
  const yDestino = obtenerYLinea(jugador.lineaObjetivo);
  jugador.yActual = THREE.MathUtils.damp(
    jugador.yActual,
    yDestino,
    CONFIG.jugador.velocidadCambioLinea,
    dt
  );
  jugador.xMundo = distanciaRecorrida;

  const baseSegura = velocidadBase > 0 ? velocidadBase : 5.5;
  const ritmo = 6 + (velocidadActual / baseSegura) * 3.5;
  jugador.faseAnimacion += dt * ritmo;

  const paso = Math.sin(jugador.faseAnimacion);
  const rebote = Math.abs(Math.cos(jugador.faseAnimacion)) * 0.11;

  jugador.grupo.position.set(distanciaRecorrida, jugador.yActual + rebote, 0);

  // Animación de caminar, bastón, sombrero y bigote
  jugador.piernaIzq.rotation.z = paso * 0.55;
  jugador.piernaDer.rotation.z = -paso * 0.55;
  jugador.baston.rotation.z = -paso * 0.35 - 0.1;
  jugador.sombrero.rotation.z = paso * 0.06;
  jugador.bigote.rotation.z = Math.sin(jugador.faseAnimacion * 1.5) * 0.08;

  // Parpadeo al chocar con cable roto
  if (jugador.tiempoParpadeoHerida > 0) {
    jugador.tiempoParpadeoHerida = Math.max(0, jugador.tiempoParpadeoHerida - dt);
    const parpadeo = Math.floor(jugador.tiempoParpadeoHerida * 16) % 2 === 0;
    jugador.modelo.visible = !parpadeo;
  } else {
    jugador.modelo.visible = true;
  }

  // Aura celeste al recuperar vida cada 10 notas
  if (jugador.tiempoDestelloCuracion > 0) {
    jugador.tiempoDestelloCuracion = Math.max(0, jugador.tiempoDestelloCuracion - dt);
    const progreso = 1 - jugador.tiempoDestelloCuracion / CONFIG.jugador.duracionDestelloCuracion;
    jugador.aroCuracion.visible = true;
    jugador.aroCuracion.scale.setScalar(1 + progreso * 0.85);
    jugador.aroCuracionMat.opacity = (1 - progreso) * 0.85;
  } else {
    jugador.aroCuracion.visible = false;
  }
}
