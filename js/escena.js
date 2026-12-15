import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CONFIG, obtenerYLinea } from './config.js';

const CICLO_DECORACION = 78;
const _dummyCompas = new THREE.Object3D();

const PATRONES_TEMA = {
  alicia: [
    { tipo: 'florRosa', x: 5, y: -6.4, z: -4.8, escala: 1.05 },
    { tipo: 'bolaMundo', x: 13, y: 6.4, z: -6.5, escala: 1.1 },
    { tipo: 'dinero', x: 20, y: -6.3, z: -5.4, escala: 1.0 },
    { tipo: 'reloj', x: 27, y: 6.6, z: -6.0, escala: 1.0 },
    { tipo: 'cucaracha', x: 33, y: -6.7, z: -4.6, escala: 1.0 },
    { tipo: 'conejo', x: 41, y: -6.1, z: -5.8, escala: 1.05 },
    { tipo: 'cartaCorazones', x: 48, y: 6.3, z: -5.6, escala: 1.0 },
    { tipo: 'sombrero', x: 56, y: 6.5, z: -6.2, escala: 1.05 },
    { tipo: 'tetera', x: 64, y: -6.2, z: -5.5, escala: 1.05 },
    { tipo: 'lemaAlicia', x: 71, y: 6.35, z: -6.6, escala: 1.0 },
  ],
  verano: [
    { tipo: 'flotador', x: 6, y: -6.3, z: -5.2, escala: 1.08 },
    { tipo: 'sombrilla', x: 14, y: -6.0, z: -6.0, escala: 1.1 },
    { tipo: 'pelota', x: 22, y: 6.4, z: -5.8, escala: 1.05 },
    { tipo: 'cremaSolar', x: 30, y: -6.3, z: -5.0, escala: 1.05 },
    { tipo: 'chanclas', x: 38, y: 6.3, z: -5.5, escala: 1.05 },
    { tipo: 'flotador', x: 46, y: 6.4, z: -6.0, escala: 0.95 },
    { tipo: 'sombrilla', x: 54, y: -6.1, z: -5.6, escala: 1.05 },
    { tipo: 'pelota', x: 62, y: -6.3, z: -4.9, escala: 1.0 },
    { tipo: 'chanclas', x: 70, y: -6.4, z: -5.4, escala: 1.05 },
  ],
  pirata: [
    { tipo: 'calavera', x: 6, y: 6.4, z: -5.6, escala: 1.05 },
    { tipo: 'barcoPirata', x: 15, y: -6.1, z: -6.8, escala: 1.12 },
    { tipo: 'rayo', x: 23, y: 6.6, z: -6.0, escala: 1.05 },
    { tipo: 'ancla', x: 31, y: -6.2, z: -5.2, escala: 1.05 },
    { tipo: 'sirena', x: 40, y: -6.1, z: -5.8, escala: 1.05 },
    { tipo: 'barrilPirata', x: 48, y: -6.4, z: -5.0, escala: 1.05 },
    { tipo: 'rayo', x: 56, y: 6.5, z: -5.8, escala: 1.05 },
    { tipo: 'calavera', x: 64, y: -6.3, z: -5.4, escala: 1.0 },
    { tipo: 'ancla', x: 72, y: 6.3, z: -5.8, escala: 1.0 },
  ],
};

export function crearEscena3D(renderer, isSoftwareGl, nivelInicial) {
  const scene = new THREE.Scene();

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const luzHemi = new THREE.HemisphereLight(0xeef8ff, 0x93c5fd, 1.05);
  scene.add(luzHemi);

  const luzPrincipal = new THREE.DirectionalLight(0xfffbeb, 1.45);
  luzPrincipal.position.set(10, 16, 18);
  if (!isSoftwareGl) {
    luzPrincipal.castShadow = true;
    luzPrincipal.shadow.mapSize.set(1024, 1024);
    luzPrincipal.shadow.camera.near = 2;
    luzPrincipal.shadow.camera.far = 55;
    luzPrincipal.shadow.camera.left = -18;
    luzPrincipal.shadow.camera.right = 18;
    luzPrincipal.shadow.camera.top = 12;
    luzPrincipal.shadow.camera.bottom = -12;
    luzPrincipal.shadow.bias = -0.0005;
    luzPrincipal.shadow.normalBias = 0.02;
  }
  scene.add(luzPrincipal);
  scene.add(luzPrincipal.target);

  const luzContra = new THREE.DirectionalLight(0xdbeafe, 0.55);
  luzContra.position.set(-12, 6, -10);
  scene.add(luzContra);

  const raizNivel = new THREE.Group();
  scene.add(raizNivel);

  let grupoPentagrama = null;
  let decoraciones = null;

  function limpiarNivelAnterior() {
    while (raizNivel.children.length > 0) {
      const hijo = raizNivel.children[0];
      raizNivel.remove(hijo);
      hijo.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
          } else {
            if (obj.material.map) obj.material.map.dispose();
            obj.material.dispose();
          }
        }
      });
    }
  }

  function cargarNivel(nivelConfig) {
    limpiarNivelAnterior();

    const c = nivelConfig.coloresEscena;
    scene.background = new THREE.Color(c.cieloFondo);
    scene.fog = new THREE.Fog(c.niebla, 30, 74);

    luzHemi.color.setHex(c.luzHemiCielo);
    luzHemi.groundColor.setHex(c.luzHemiSuelo);
    luzPrincipal.color.setHex(c.luzPrincipal);
    luzPrincipal.intensity = c.luzPrincipalIntensidad;
    luzContra.color.setHex(c.luzContra);

    grupoPentagrama = crearPentagramaInfinito3D(nivelConfig);
    raizNivel.add(grupoPentagrama.grupo);

    decoraciones = crearDecoracionesTema3D(renderer, nivelConfig);
    raizNivel.add(decoraciones.grupo);
  }

  cargarNivel(nivelInicial);

  function actualizar(distanciaRecorrida, tiempo, lineaActivaJugador) {
    luzPrincipal.position.set(distanciaRecorrida + 8, 15, 18);
    luzPrincipal.target.position.set(distanciaRecorrida + 3, 0, 0);
    luzPrincipal.target.updateMatrixWorld();

    if (grupoPentagrama) {
      const centroVentana = distanciaRecorrida + 10;
      grupoPentagrama.banda.position.x = centroVentana;
      for (const riel of grupoPentagrama.rieles) {
        riel.position.x = centroVentana;
      }
      grupoPentagrama.resaltadorLinea.position.y = obtenerYLinea(lineaActivaJugador);
      grupoPentagrama.resaltadorLinea.position.x = distanciaRecorrida;

      const sep = CONFIG.escenario.separacionCompas;
      const baseCompas = Math.floor((distanciaRecorrida - 24) / sep) * sep;
      const count = CONFIG.escenario.cantidadCompasesVentana;
      for (let i = 0; i < count; i++) {
        _dummyCompas.position.set(baseCompas + i * sep, 0, -0.34);
        _dummyCompas.updateMatrix();
        grupoPentagrama.compasesMesh.setMatrixAt(i, _dummyCompas.matrix);
      }
      grupoPentagrama.compasesMesh.instanceMatrix.needsUpdate = true;
    }

    if (decoraciones) {
      const baseCiclo =
        Math.floor((distanciaRecorrida - 24) / CICLO_DECORACION) * CICLO_DECORACION;

      for (let idx = 0; idx < decoraciones.bloques.length; idx++) {
        decoraciones.bloques[idx].position.x = baseCiclo + idx * CICLO_DECORACION;
      }

      for (const item of decoraciones.animables) {
        item.mesh.position.y =
          item.yBase + Math.sin(tiempo * 1.35 + item.fase) * 0.22;
        item.mesh.rotation.y =
          item.rotYBase + Math.sin(tiempo * 0.7 + item.fase) * 0.14;
      }

      if (decoraciones.astro) {
        decoraciones.astro.position.x = distanciaRecorrida + 17;
      }
    }
  }

  function destruir() {
    limpiarNivelAnterior();
    envTex.dispose();
  }

  return { scene, cargarNivel, actualizar, destruir };
}

function crearPentagramaInfinito3D(nivelConfig) {
  const grupo = new THREE.Group();
  const c = nivelConfig.coloresEscena;
  const largo = CONFIG.escenario.largoVentanaPentagrama;

  const bandaGeo = new THREE.PlaneGeometry(largo, 10.4);
  const bandaMat = new THREE.MeshStandardMaterial({
    color: c.pentagramaBanda,
    roughness: 0.9,
    metalness: 0.0,
    transparent: true,
    opacity: c.pentagramaOpacidad,
  });
  const banda = new THREE.Mesh(bandaGeo, bandaMat);
  banda.position.set(10, 0, CONFIG.escenario.fondoZ);
  banda.receiveShadow = true;
  grupo.add(banda);

  const rielGeo = new THREE.CylinderGeometry(
    CONFIG.escenario.radioLinea,
    CONFIG.escenario.radioLinea,
    largo,
    10
  );
  rielGeo.rotateZ(Math.PI / 2);
  const rielMat = new THREE.MeshStandardMaterial({
    color: c.pentagramaLinea,
    roughness: 0.45,
    metalness: 0.2,
    flatShading: true,
  });

  const rieles = [];
  for (let i = 0; i < CONFIG.escenario.lineasPentagrama; i++) {
    const riel = new THREE.Mesh(rielGeo, rielMat);
    riel.position.set(10, obtenerYLinea(i), -0.22);
    grupo.add(riel);
    rieles.push(riel);
  }

  const resaltadorGeo = new THREE.CylinderGeometry(0.085, 0.085, 22, 10);
  resaltadorGeo.rotateZ(Math.PI / 2);
  const resaltadorMat = new THREE.MeshStandardMaterial({
    color: c.pentagramaActivo,
    emissive: c.pentagramaActivo,
    emissiveIntensity: 0.4,
    roughness: 0.3,
    transparent: true,
    opacity: 0.65,
  });
  const resaltadorLinea = new THREE.Mesh(resaltadorGeo, resaltadorMat);
  resaltadorLinea.position.set(0, 0, -0.18);
  grupo.add(resaltadorLinea);

  const cantidadCompases = CONFIG.escenario.cantidadCompasesVentana;
  const alturaPentagrama =
    (CONFIG.escenario.lineasPentagrama - 1) * CONFIG.escenario.espacioEntreLineas;
  const compasGeo = new THREE.BoxGeometry(0.09, alturaPentagrama, 0.08);
  const compasMat = new THREE.MeshStandardMaterial({
    color: c.compas,
    roughness: 0.6,
    metalness: 0.1,
  });
  const compasesMesh = new THREE.InstancedMesh(compasGeo, compasMat, cantidadCompases);
  compasesMesh.frustumCulled = false;
  grupo.add(compasesMesh);

  return { grupo, banda, rieles, resaltadorLinea, compasesMesh };
}

function crearDecoracionesTema3D(renderer, nivelConfig) {
  const grupo = new THREE.Group();
  const bloques = [];
  const animables = [];
  const tema = nivelConfig.tema;
  const patron = PATRONES_TEMA[tema] || PATRONES_TEMA.alicia;

  let astro = null;
  if (tema === 'verano') {
    astro = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.1, 1),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    astro.position.set(17, 7.2, -16);
    grupo.add(astro);
  } else if (tema === 'pirata') {
    astro = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.9, 1),
      new THREE.MeshBasicMaterial({ color: 0x991b1b })
    );
    astro.position.set(17, 7.2, -16);
    grupo.add(astro);
  }

  for (let b = 0; b < 2; b++) {
    const bloque = new THREE.Group();

    if (tema === 'alicia') {
      for (let c = 0; c < 4; c++) {
        const colina = new THREE.Mesh(
          new THREE.ConeGeometry(12, 5.2, 6),
          new THREE.MeshStandardMaterial({
            color: c % 2 === 0 ? 0xffffff : 0xcbe8fd,
            roughness: 0.9,
            flatShading: true,
          })
        );
        colina.position.set(10 + c * 19.5, -8.8, -10.5);
        colina.scale.set(1.2, 1, 0.55);
        bloque.add(colina);
      }
      for (let n = 0; n < 4; n++) {
        const nube = crearNubeLowPoly(0xffffff);
        nube.position.set(8 + n * 19, 7.6 + (n % 2) * 0.9, -11);
        bloque.add(nube);
      }
    } else if (tema === 'verano') {
      const mar = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 6, 3.2, 4),
        new THREE.MeshStandardMaterial({
          color: 0x06b6d4,
          roughness: 0.35,
          metalness: 0.15,
          flatShading: true,
        })
      );
      mar.position.set(CICLO_DECORACION * 0.5, -8.4, -10.5);
      bloque.add(mar);

      const arena = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 6, 2.2, 3.5),
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          roughness: 0.9,
          flatShading: true,
        })
      );
      arena.position.set(CICLO_DECORACION * 0.5, -7.8, -7.5);
      bloque.add(arena);

      for (let n = 0; n < 4; n++) {
        const nube = crearNubeLowPoly(0xffffff);
        nube.position.set(7 + n * 19, 7.6 + (n % 2) * 0.8, -11);
        bloque.add(nube);
      }
    } else {
      const marOscuro = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 6, 3.4, 4),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.45,
          metalness: 0.3,
          flatShading: true,
        })
      );
      marOscuro.position.set(CICLO_DECORACION * 0.5, -8.5, -10.5);
      bloque.add(marOscuro);

      const cubierta = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 6, 1.8, 3.2),
        new THREE.MeshStandardMaterial({
          color: 0x451a03,
          roughness: 0.85,
          flatShading: true,
        })
      );
      cubierta.position.set(CICLO_DECORACION * 0.5, -7.9, -7.6);
      bloque.add(cubierta);

      for (let n = 0; n < 4; n++) {
        const nubeTormenta = crearNubeLowPoly(0x334155);
        nubeTormenta.position.set(9 + n * 19, 7.7 + (n % 2) * 0.7, -11);
        bloque.add(nubeTormenta);
      }
    }

    for (const def of patron) {
      const mesh = crearMotivoLowPoly(def.tipo, renderer);
      mesh.position.set(def.x, def.y, def.z);
      mesh.scale.setScalar(def.escala);
      bloque.add(mesh);

      animables.push({
        mesh,
        yBase: def.y,
        rotYBase: mesh.rotation.y,
        fase: def.x * 0.23,
      });
    }

    grupo.add(bloque);
    bloques.push(bloque);
  }

  return { grupo, bloques, animables, astro };
}

function crearNubeLowPoly(colorHex) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.85,
    flatShading: true,
  });
  const esferas = [
    [0, 0, 0, 1.1],
    [-1.0, -0.2, 0.1, 0.8],
    [1.05, -0.15, -0.1, 0.85],
    [0.2, 0.35, 0.1, 0.75],
  ];
  for (const [x, y, z, r] of esferas) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat);
    m.position.set(x, y, z);
    g.add(m);
  }
  return g;
}

function crearMotivoLowPoly(tipo, renderer) {
  const g = new THREE.Group();
  const matBlanco = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.65,
    flatShading: true,
  });
  const matAzulClaro = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.55,
    flatShading: true,
  });
  const matTinta = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.5,
    flatShading: true,
  });

  switch (tipo) {
    case 'florRosa': {
      const tallo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 1.4, 6),
        new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.7, flatShading: true })
      );
      tallo.position.y = -0.7;
      g.add(tallo);
      const petaloMat = new THREE.MeshStandardMaterial({
        color: 0xf9a8d4,
        roughness: 0.55,
        flatShading: true,
      });
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5;
        const petalo = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 5), petaloMat);
        petalo.position.set(Math.cos(ang) * 0.48, Math.sin(ang) * 0.48, 0);
        petalo.rotation.z = ang - Math.PI / 2;
        g.add(petalo);
      }
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), matBlanco));
      break;
    }

    case 'dinero': {
      const billete = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.78, 0.1), matBlanco);
      billete.rotation.z = -0.18;
      g.add(billete);
      const marco = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.54, 0.12), matAzulClaro);
      marco.rotation.z = -0.18;
      g.add(marco);
      const moneda = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.1, 8),
        new THREE.MeshStandardMaterial({
          color: 0x7dd3fc,
          metalness: 0.45,
          roughness: 0.35,
          flatShading: true,
        })
      );
      moneda.rotation.x = Math.PI / 2;
      moneda.position.set(0.55, -0.35, 0.16);
      g.add(moneda);
      break;
    }

    case 'cucaracha': {
      const cuerpo = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 7, 5),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65, flatShading: true })
      );
      cuerpo.scale.set(1.35, 0.58, 0.72);
      g.add(cuerpo);
      const cabeza = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), matTinta);
      cabeza.position.set(0.68, 0.04, 0);
      g.add(cabeza);
      for (const lado of [-1, 1]) {
        for (let p = -1; p <= 1; p++) {
          const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 5), matTinta);
          pata.position.set(p * 0.28, -0.25, lado * 0.35);
          pata.rotation.x = lado * 0.6;
          g.add(pata);
        }
        const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 4), matTinta);
        antena.position.set(0.92, 0.18, lado * 0.12);
        antena.rotation.z = -0.9;
        antena.rotation.y = lado * 0.3;
        g.add(antena);
      }
      break;
    }

    case 'bolaMundo': {
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), matAzulClaro));
      const cont1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), matBlanco);
      cont1.position.set(-0.32, 0.28, 0.62);
      g.add(cont1);
      const cont2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), matBlanco);
      cont2.position.set(0.35, -0.22, 0.62);
      g.add(cont2);
      const negroMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const ecuador = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.04, 6, 18), negroMat);
      ecuador.rotation.x = Math.PI / 2;
      g.add(ecuador);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.04, 6, 18), negroMat));
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.045, 6, 18), negroMat);
      aro.rotation.y = Math.PI / 2;
      g.add(aro);
      break;
    }

    case 'reloj': {
      const caja = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.22, 12), matBlanco);
      caja.rotation.x = Math.PI / 2;
      g.add(caja);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 14), matTinta));
      const anilla = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 6, 10), matTinta);
      anilla.position.y = 0.92;
      g.add(anilla);
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.06), matTinta);
      m1.position.set(0, 0.2, 0.14);
      g.add(m1);
      const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.06), matTinta);
      m2.position.set(0.16, 0, 0.14);
      g.add(m2);
      break;
    }

    case 'conejo': {
      const torso = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.95, 7), matAzulClaro);
      torso.position.y = -0.35;
      g.add(torso);
      const cabeza = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), matBlanco);
      cabeza.position.y = 0.35;
      g.add(cabeza);
      for (const lado of [-1, 1]) {
        const oreja = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 5), matBlanco);
        oreja.position.set(lado * 0.22, 0.98, 0);
        oreja.rotation.z = -lado * 0.16;
        g.add(oreja);
      }
      const nariz = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09, 0),
        new THREE.MeshStandardMaterial({ color: 0xf472b6, flatShading: true })
      );
      nariz.position.set(0, 0.32, 0.42);
      g.add(nariz);
      break;
    }

    case 'cartaCorazones': {
      const carta = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.48, 0.1), matBlanco);
      carta.rotation.z = 0.12;
      g.add(carta);
      const corazonMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        roughness: 0.45,
        flatShading: true,
      });
      const l1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), corazonMat);
      l1.position.set(-0.12, 0.1, 0.09);
      g.add(l1);
      const l2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), corazonMat);
      l2.position.set(0.12, 0.1, 0.09);
      g.add(l2);
      const punta = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.38, 4), corazonMat);
      punta.rotation.z = Math.PI;
      punta.position.set(0, -0.1, 0.09);
      g.add(punta);
      break;
    }

    case 'sombrero': {
      g.rotation.z = -0.14;
      const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.44, 0.92, 8), matBlanco);
      copa.position.y = 0.2;
      g.add(copa);
      const cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.46, 0.22, 8), matAzulClaro);
      cinta.position.y = -0.12;
      g.add(cinta);
      const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 10), matBlanco);
      ala.position.y = -0.28;
      g.add(ala);
      break;
    }

    case 'tetera': {
      const cuerpo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), matBlanco);
      cuerpo.scale.set(1.1, 0.85, 1.0);
      g.add(cuerpo);
      const banda = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.07, 6, 12), matAzulClaro);
      banda.rotation.x = Math.PI / 2;
      g.add(banda);
      const asa = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.07, 6, 10), matBlanco);
      asa.position.set(0.65, 0.05, 0);
      g.add(asa);
      const pitorro = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 6), matBlanco);
      pitorro.position.set(-0.75, 0.12, 0);
      pitorro.rotation.z = 0.95;
      g.add(pitorro);
      const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.18, 8), matAzulClaro);
      tapa.position.y = 0.58;
      g.add(tapa);
      break;
    }

    case 'lemaAlicia': {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 496, 112);
      ctx.fillStyle = '#1e3a5f';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('«Arriba el capital,', 256, 46);
      ctx.fillText('abajo las flores»', 256, 86);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.95, 0.12),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })
      );
      g.add(placa);
      break;
    }

    case 'flotador': {
      const aroMat = new THREE.MeshStandardMaterial({
        color: 0xfb7185,
        roughness: 0.35,
        flatShading: true,
      });
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 8, 14), aroMat));
      const franja = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.26, 8, 6, Math.PI * 0.45), matBlanco);
      g.add(franja);
      const franja2 = franja.clone();
      franja2.rotation.z = Math.PI;
      g.add(franja2);
      break;
    }

    case 'cremaSolar': {
      const bote = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 1.15, 0.32),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4, flatShading: true })
      );
      g.add(bote);
      const tapon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.2, 0.24, 8),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, flatShading: true })
      );
      tapon.position.y = 0.68;
      g.add(tapon);
      const sol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.35, 8),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, flatShading: true })
      );
      sol.rotation.x = Math.PI / 2;
      g.add(sol);
      break;
    }

    case 'sombrilla': {
      g.rotation.z = 0.12;
      const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.85, 6), matBlanco);
      palo.position.y = -0.35;
      g.add(palo);
      const copa = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 0.52, 8),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.5, flatShading: true })
      );
      copa.position.y = 0.65;
      g.add(copa);
      const copaCoral = new THREE.Mesh(
        new THREE.ConeGeometry(1.16, 0.52, 4, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.5, flatShading: true })
      );
      copaCoral.position.y = 0.655;
      g.add(copaCoral);
      break;
    }

    case 'pelota': {
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), matBlanco));
      g.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.7, 8, 6, 0, Math.PI * 0.65),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, flatShading: true })
        )
      );
      g.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.7, 8, 6, Math.PI, Math.PI * 0.65),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, flatShading: true })
        )
      );
      break;
    }

    case 'chanclas': {
      for (const idx of [-1, 1]) {
        const par = new THREE.Group();
        par.position.set(idx * 0.38, idx * 0.1, 0);
        par.rotation.z = idx * 0.18;
        par.add(
          new THREE.Mesh(
            new THREE.BoxGeometry(0.52, 1.05, 0.12),
            new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.6, flatShading: true })
          )
        );
        const tiraMat = new THREE.MeshStandardMaterial({
          color: 0xf97316,
          roughness: 0.5,
          flatShading: true,
        });
        const tira1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 5), tiraMat);
        tira1.position.set(-0.1, 0.12, 0.1);
        tira1.rotation.z = -0.45;
        par.add(tira1);
        const tira2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 5), tiraMat);
        tira2.position.set(0.1, 0.12, 0.1);
        tira2.rotation.z = 0.45;
        par.add(tira2);
        g.add(par);
      }
      break;
    }

    case 'calavera': {
      const huesoMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.65,
        flatShading: true,
      });
      const oscuroMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, flatShading: true });
      const cráneo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56, 1), huesoMat);
      cráneo.position.y = 0.16;
      g.add(cráneo);
      const mandibula = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.42), huesoMat);
      mandibula.position.set(0, -0.26, 0.06);
      g.add(mandibula);
      for (const sx of [-0.18, 0.18]) {
        const ojo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), oscuroMat);
        ojo.position.set(sx, 0.16, 0.48);
        g.add(ojo);
      }
      for (const rot of [-0.65, 0.65]) {
        const hueso = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 6), huesoMat);
        hueso.rotation.z = rot;
        hueso.position.set(0, -0.35, -0.2);
        g.add(hueso);
      }
      break;
    }

    case 'ancla': {
      const hierroMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.75,
        roughness: 0.35,
        flatShading: true,
      });
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.45, 6), hierroMat));
      const barra = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.14), hierroMat);
      barra.position.y = 0.38;
      g.add(barra);
      const arco = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.1, 6, 12, Math.PI), hierroMat);
      arco.rotation.z = Math.PI;
      arco.position.y = -0.22;
      g.add(arco);
      const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 6, 10), hierroMat);
      argolla.position.y = 0.85;
      g.add(argolla);
      break;
    }

    case 'rayo': {
      const rayoMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 0.55,
        roughness: 0.3,
        flatShading: true,
      });
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 0.14), rayoMat);
      seg1.position.set(0.12, 0.42, 0);
      seg1.rotation.z = -0.45;
      g.add(seg1);
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.14), rayoMat);
      seg2.position.set(-0.08, -0.35, 0);
      seg2.rotation.z = -0.5;
      g.add(seg2);
      break;
    }

    case 'barcoPirata': {
      const maderaOscura = new THREE.MeshStandardMaterial({
        color: 0x78350f,
        roughness: 0.8,
        flatShading: true,
      });
      const velaOscura = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.7,
        flatShading: true,
      });
      const rojoMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        roughness: 0.5,
        flatShading: true,
      });
      const casco = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.65, 0.65, 6), maderaOscura);
      casco.scale.set(1.6, 1, 0.65);
      casco.position.y = -0.35;
      g.add(casco);
      const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.85, 6), maderaOscura);
      mastil.position.y = 0.55;
      g.add(mastil);
      const vela = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.08), velaOscura);
      vela.position.set(0, 0.62, 0.06);
      g.add(vela);
      const bandera = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 4), rojoMat);
      bandera.rotation.z = -Math.PI / 2;
      bandera.position.set(0.25, 1.45, 0);
      g.add(bandera);
      break;
    }

    case 'sirena': {
      const cola = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 1.1, 6),
        new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.4, flatShading: true })
      );
      cola.position.y = -0.45;
      cola.rotation.z = Math.PI + 0.25;
      g.add(cola);
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.24, 0.55, 6),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6, flatShading: true })
      );
      torso.position.y = 0.25;
      g.add(torso);
      const cabeza = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6, flatShading: true })
      );
      cabeza.position.y = 0.66;
      g.add(cabeza);
      const pelo = new THREE.Mesh(
        new THREE.ConeGeometry(0.3, 0.55, 5),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5, flatShading: true })
      );
      pelo.position.set(-0.14, 0.58, -0.05);
      pelo.rotation.z = 0.45;
      g.add(pelo);
      break;
    }

    case 'barrilPirata': {
      const madera = new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughness: 0.75,
        flatShading: true,
      });
      const aroMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        metalness: 0.7,
        roughness: 0.4,
        flatShading: true,
      });
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.48, 1.1, 9), madera));
      for (const y of [-0.3, 0.3]) {
        const aro = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.05, 5, 12), aroMat);
        aro.rotation.x = Math.PI / 2;
        aro.position.y = y;
        g.add(aro);
      }
      break;
    }
  }

  return g;
}
