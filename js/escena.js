import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CONFIG, obtenerYLinea } from './config.js';

const CICLO_DECORACION = 110;
const _dummyCompas = new THREE.Object3D();

const PALETAS_VISUALES = {
  alicia: {
    cieloFondo: 0x7fd4ff,
    niebla: 0xaee6ff,
    nieblaCerca: 36,
    nieblaLejos: 94,
    luzHemiCielo: 0xffffff,
    luzHemiSuelo: 0x38bdf8,
    luzHemiIntensidad: 1.2,
    luzPrincipal: 0xfffef0,
    luzPrincipalIntensidad: 1.55,
    luzContra: 0x60a5fa,
    luzContraIntensidad: 0.75,
    pentagramaBanda: 0xffffff,
    pentagramaOpacidad: 0.88,
    pentagramaLinea: 0x1d4ed8,
    pentagramaActivo: 0x0099ff,
    compas: 0x38bdf8,
  },
  aura: {
    cieloFondo: 0xb91c1c,
    niebla: 0x991b1b,
    nieblaCerca: 40,
    nieblaLejos: 102,
    luzHemiCielo: 0xfff5f5,
    luzHemiSuelo: 0x7f1d1d,
    luzHemiIntensidad: 1.25,
    luzPrincipal: 0xfff8f6,
    luzPrincipalIntensidad: 1.6,
    luzContra: 0xfca5a5,
    luzContraIntensidad: 0.72,
    pentagramaBanda: 0xfff8f6,
    pentagramaOpacidad: 0.78,
    pentagramaLinea: 0x18181b,
    pentagramaActivo: 0xdc2626,
    compas: 0xef4444,
  },
  verano: {
    cieloFondo: 0x26d0f5,
    niebla: 0x7be9ff,
    nieblaCerca: 38,
    nieblaLejos: 98,
    luzHemiCielo: 0xfff8db,
    luzHemiSuelo: 0x06b6d4,
    luzHemiIntensidad: 1.25,
    luzPrincipal: 0xffe89e,
    luzPrincipalIntensidad: 1.7,
    luzContra: 0xff8c42,
    luzContraIntensidad: 0.7,
    pentagramaBanda: 0xfffbeb,
    pentagramaOpacidad: 0.86,
    pentagramaLinea: 0x0369a1,
    pentagramaActivo: 0xff6b00,
    compas: 0x06b6d4,
  },
  pirata: {
    cieloFondo: 0x09050f,
    niebla: 0x240712,
    nieblaCerca: 36,
    nieblaLejos: 94,
    luzHemiCielo: 0x94a3b8,
    luzHemiSuelo: 0x7f1d1d,
    luzHemiIntensidad: 1.15,
    luzPrincipal: 0xf8fafc,
    luzPrincipalIntensidad: 1.65,
    luzContra: 0xff1e2d,
    luzContraIntensidad: 1.3,
    pentagramaBanda: 0x111522,
    pentagramaOpacidad: 0.88,
    pentagramaLinea: 0xe2e8f0,
    pentagramaActivo: 0xff1e2d,
    compas: 0xef4444,
  },
};

const PATRONES_TEMA = {
  alicia: [
    { tipo: 'florRosa', x: 7, y: -7.1, z: -8.6, escala: 2.55 },
    { tipo: 'bolaMundo', x: 18, y: 7.5, z: -10.2, escala: 2.45 },
    { tipo: 'reloj', x: 29, y: -7.2, z: -9.4, escala: 2.35 },
    { tipo: 'dinero', x: 40, y: 7.4, z: -9.8, escala: 2.35 },
    { tipo: 'conejo', x: 51, y: -7.0, z: -9.2, escala: 2.45 },
    { tipo: 'cartaCorazones', x: 62, y: 7.4, z: -9.6, escala: 2.3 },
    { tipo: 'cucaracha', x: 73, y: -7.6, z: -8.8, escala: 2.25 },
    { tipo: 'sombrero', x: 84, y: 7.4, z: -10.0, escala: 2.4 },
    { tipo: 'tetera', x: 95, y: -7.2, z: -9.2, escala: 2.45 },
    { tipo: 'lemaAlicia', x: 103, y: 7.5, z: -10.2, escala: 2.1 },
  ],
  aura: [
    { tipo: 'guitarraSilla', x: 8, y: -6.9, z: -9.6, escala: 2.55 },
    { tipo: 'bocadilloPensamiento', x: 20, y: 7.4, z: -9.8, escala: 2.4 },
    { tipo: 'ninoCera', x: 32, y: -6.9, z: -9.5, escala: 2.55 },
    { tipo: 'bucleTemporal', x: 44, y: 7.4, z: -9.6, escala: 2.45 },
    { tipo: 'tornadoCera', x: 56, y: -7.0, z: -10.0, escala: 2.6 },
    { tipo: 'notaCera', x: 68, y: 7.5, z: -9.4, escala: 2.35 },
    { tipo: 'fotoRecuerdo', x: 80, y: -7.1, z: -9.4, escala: 2.45 },
    { tipo: 'notaCera', x: 92, y: -7.2, z: -9.2, escala: 2.3 },
    { tipo: 'bucleTemporal', x: 103, y: 7.4, z: -9.8, escala: 2.35 },
  ],
  verano: [
    { tipo: 'sombrilla', x: 8, y: -6.9, z: -9.6, escala: 2.7 },
    { tipo: 'flotador', x: 20, y: 7.4, z: -9.8, escala: 2.35 },
    { tipo: 'palmera', x: 32, y: -7.3, z: -11.0, escala: 2.75 },
    { tipo: 'pelota', x: 44, y: 7.4, z: -9.5, escala: 2.35 },
    { tipo: 'cremaSolar', x: 56, y: -7.1, z: -8.9, escala: 2.4 },
    { tipo: 'chanclas', x: 68, y: 7.4, z: -9.6, escala: 2.35 },
    { tipo: 'sombrilla', x: 80, y: -6.9, z: -9.8, escala: 2.6 },
    { tipo: 'flotador', x: 92, y: -7.4, z: -8.8, escala: 2.25 },
    { tipo: 'palmera', x: 102, y: 7.2, z: -11.4, escala: 2.35 },
  ],
  pirata: [
    { tipo: 'barcoPirata', x: 10, y: -6.9, z: -11.2, escala: 2.85 },
    { tipo: 'calavera', x: 23, y: 7.4, z: -9.6, escala: 2.45 },
    { tipo: 'garraDiablo', x: 35, y: -7.1, z: -10.5, escala: 2.75 },
    { tipo: 'rayo', x: 47, y: 7.5, z: -9.8, escala: 2.55 },
    { tipo: 'ancla', x: 59, y: -7.0, z: -9.2, escala: 2.45 },
    { tipo: 'sirena', x: 72, y: -7.0, z: -9.8, escala: 2.45 },
    { tipo: 'barrilPirata', x: 84, y: -7.3, z: -8.8, escala: 2.35 },
    { tipo: 'rayo', x: 95, y: 7.5, z: -9.6, escala: 2.45 },
    { tipo: 'calavera', x: 104, y: 7.4, z: -10.0, escala: 2.35 },
  ],
};

export function crearEscena3D(renderer, isSoftwareGl, nivelInicial) {
  const scene = new THREE.Scene();

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const luzHemi = new THREE.HemisphereLight(0xffffff, 0x38bdf8, 1.2);
  scene.add(luzHemi);

  const luzPrincipal = new THREE.DirectionalLight(0xfffef0, 1.55);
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

  const luzContra = new THREE.DirectionalLight(0x60a5fa, 0.75);
  luzContra.position.set(-12, 6, -12);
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

    const paleta = PALETAS_VISUALES[nivelConfig.tema] || PALETAS_VISUALES.alicia;
    scene.background = new THREE.Color(paleta.cieloFondo);
    scene.fog = new THREE.Fog(paleta.niebla, paleta.nieblaCerca, paleta.nieblaLejos);

    luzHemi.color.setHex(paleta.luzHemiCielo);
    luzHemi.groundColor.setHex(paleta.luzHemiSuelo);
    luzHemi.intensity = paleta.luzHemiIntensidad;

    luzPrincipal.color.setHex(paleta.luzPrincipal);
    luzPrincipal.intensity = paleta.luzPrincipalIntensidad;

    luzContra.color.setHex(paleta.luzContra);
    luzContra.intensity = paleta.luzContraIntensidad;

    grupoPentagrama = crearPentagramaInfinito3D(paleta);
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
        Math.floor((distanciaRecorrida - 32) / CICLO_DECORACION) * CICLO_DECORACION;

      for (let idx = 0; idx < decoraciones.bloques.length; idx++) {
        decoraciones.bloques[idx].position.x = baseCiclo + idx * CICLO_DECORACION;
      }

      for (const item of decoraciones.animables) {
        item.mesh.position.y =
          item.yBase + Math.sin(tiempo * 1.25 + item.fase) * 0.28;
        item.mesh.rotation.y =
          item.rotYBase + Math.sin(tiempo * 0.65 + item.fase) * 0.16;
      }

      for (const ola of decoraciones.olas) {
        ola.position.y = ola.userData.yBase + Math.sin(tiempo * 1.9 + ola.userData.fase) * 0.18;
      }

      if (decoraciones.astro) {
        decoraciones.astro.position.x = distanciaRecorrida + 20;
        decoraciones.astro.rotation.z = tiempo * 0.14;
      }
    }
  }

  function destruir() {
    limpiarNivelAnterior();
    envTex.dispose();
  }

  return { scene, cargarNivel, actualizar, destruir };
}

function crearPentagramaInfinito3D(paleta) {
  const grupo = new THREE.Group();
  const largo = CONFIG.escenario.largoVentanaPentagrama;

  const bandaGeo = new THREE.PlaneGeometry(largo, 10.4);
  const bandaMat = new THREE.MeshStandardMaterial({
    color: paleta.pentagramaBanda,
    roughness: 0.85,
    metalness: 0.0,
    transparent: true,
    opacity: paleta.pentagramaOpacidad,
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
    color: paleta.pentagramaLinea,
    roughness: 0.35,
    metalness: 0.25,
    flatShading: true,
  });

  const rieles = [];
  for (let i = 0; i < CONFIG.escenario.lineasPentagrama; i++) {
    const riel = new THREE.Mesh(rielGeo, rielMat);
    riel.position.set(10, obtenerYLinea(i), -0.22);
    grupo.add(riel);
    rieles.push(riel);
  }

  const cantidadCompases = CONFIG.escenario.cantidadCompasesVentana;
  const alturaPentagrama =
    (CONFIG.escenario.lineasPentagrama - 1) * CONFIG.escenario.espacioEntreLineas;
  const compasGeo = new THREE.BoxGeometry(0.1, alturaPentagrama, 0.08);
  const compasMat = new THREE.MeshStandardMaterial({
    color: paleta.compas,
    roughness: 0.5,
    metalness: 0.15,
  });
  const compasesMesh = new THREE.InstancedMesh(compasGeo, compasMat, cantidadCompases);
  compasesMesh.frustumCulled = false;
  grupo.add(compasesMesh);

  return { grupo, banda, rieles, compasesMesh };
}

function crearDecoracionesTema3D(renderer, nivelConfig) {
  const grupo = new THREE.Group();
  const bloques = [];
  const animables = [];
  const olas = [];
  const tema = nivelConfig.tema;
  const patron = PATRONES_TEMA[tema] || PATRONES_TEMA.alicia;

  let astro = null;
  if (tema === 'verano') {
    astro = new THREE.Group();
    const solCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3.1, 1),
      new THREE.MeshBasicMaterial({ color: 0xffd000 })
    );
    astro.add(solCore);
    const rayMat = new THREE.MeshBasicMaterial({ color: 0xff9e00, side: THREE.DoubleSide });
    for (let r = 0; r < 10; r++) {
      const ang = (r * Math.PI * 2) / 10;
      const rayo = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.7, 4), rayMat);
      rayo.position.set(Math.cos(ang) * 4.15, Math.sin(ang) * 4.15, -0.2);
      rayo.rotation.z = ang - Math.PI / 2;
      astro.add(rayo);
    }
    astro.position.set(20, 8.6, -21);
    grupo.add(astro);
  } else if (tema === 'aura') {
    // Aura concéntrica dibujada con anillos rojos, blancos y negros
    astro = new THREE.Group();
    const nucleo = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.3, 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    astro.add(nucleo);
    const aroNegro = new THREE.Mesh(
      new THREE.TorusGeometry(3.0, 0.22, 6, 22),
      new THREE.MeshBasicMaterial({ color: 0x0f0f14 })
    );
    astro.add(aroNegro);
    const aroRojo = new THREE.Mesh(
      new THREE.TorusGeometry(3.85, 0.16, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0xfca5a5 })
    );
    astro.add(aroRojo);
    const aroBlanco = new THREE.Mesh(
      new THREE.TorusGeometry(4.55, 0.12, 6, 18),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    astro.add(aroBlanco);
    astro.position.set(20, 8.6, -21);
    grupo.add(astro);
  } else if (tema === 'pirata') {
    astro = new THREE.Group();
    const luna = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3.0, 1),
      new THREE.MeshBasicMaterial({ color: 0xef233c })
    );
    astro.add(luna);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 4.4, 24),
      new THREE.MeshBasicMaterial({
        color: 0xff4d6d,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
      })
    );
    astro.add(halo);
    astro.position.set(20, 8.6, -21);
    grupo.add(astro);
  } else {
    // Sol fantástico blanco/celeste de Alicia
    astro = new THREE.Group();
    const discoAstro = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.8, 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    astro.add(discoAstro);
    const anilloAstro = new THREE.Mesh(
      new THREE.TorusGeometry(3.7, 0.16, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    astro.add(anilloAstro);
    astro.position.set(20, 8.8, -21);
    grupo.add(astro);
  }

  for (let b = 0; b < 2; b++) {
    const bloque = new THREE.Group();

    if (tema === 'alicia') {
      // Colinas fantásticas alternando blanco brillante y azul turquesa saturado
      for (let c = 0; c < 5; c++) {
        const colina = new THREE.Mesh(
          new THREE.ConeGeometry(16, 7.6, 7),
          new THREE.MeshStandardMaterial({
            color: c % 2 === 0 ? 0xffffff : 0x38bdf8,
            roughness: 0.72,
            flatShading: true,
          })
        );
        colina.position.set(11 + c * 22, -10.8, -15.5);
        colina.scale.set(1.25, 1, 0.55);
        bloque.add(colina);
      }
      // Arcos decorativos estilizados azul/rosa al fondo
      for (let a = 0; a < 3; a++) {
        const arco = new THREE.Mesh(
          new THREE.TorusGeometry(4.2, 0.48, 7, 16, Math.PI),
          new THREE.MeshStandardMaterial({
            color: a % 2 === 0 ? 0xf472b6 : 0x0284c7,
            roughness: 0.45,
            flatShading: true,
          })
        );
        arco.position.set(22 + a * 36, -9.8, -16.5);
        bloque.add(arco);
      }
      for (let n = 0; n < 5; n++) {
        const nube = crearNubeLowPoly(0xffffff, 1.55);
        nube.position.set(10 + n * 22, 9.2 + (n % 2) * 1.1, -15);
        bloque.add(nube);
      }
    } else if (tema === 'aura') {
      // Mural trasero estilo pintura de cera blanca y negra sobre rojo escarlata
      const muralTex = crearTexturaMuralCeraAura(renderer);
      const mural = new THREE.Mesh(
        new THREE.PlaneGeometry(CICLO_DECORACION, 28),
        new THREE.MeshBasicMaterial({ map: muralTex })
      );
      mural.position.set(CICLO_DECORACION * 0.5, 0, -23.5);
      bloque.add(mural);

      // Trazos inferiores de cera negra y blanca (ondulaciones sutiles)
      const sueloRojo = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 12, 3.6, 4.4),
        new THREE.MeshStandardMaterial({
          color: 0x18181b,
          roughness: 0.88,
          flatShading: true,
        })
      );
      sueloRojo.position.set(CICLO_DECORACION * 0.5, -9.8, -14.0);
      bloque.add(sueloRojo);

      for (let w = 0; w < 7; w++) {
        const trazo = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.55, 14, 6),
          new THREE.MeshStandardMaterial({
            color: w % 2 === 0 ? 0xffffff : 0xef4444,
            roughness: 0.78,
            flatShading: true,
          })
        );
        trazo.rotation.z = Math.PI / 2;
        trazo.position.set(8 + w * 16, -8.1, -12.2);
        trazo.userData.yBase = -8.1;
        trazo.userData.fase = w * 0.95;
        bloque.add(trazo);
        olas.push(trazo);
      }

      // Nubes/garabatos suaves en blanco y carbón en la parte superior
      for (let n = 0; n < 5; n++) {
        const nubeCera = crearNubeLowPoly(n % 2 === 0 ? 0xffffff : 0x1f1f26, 1.38);
        nubeCera.position.set(11 + n * 22, 9.4 + (n % 2) * 0.8, -15.5);
        bloque.add(nubeCera);
      }
    } else if (tema === 'verano') {
      const mar = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 12, 4.4, 5),
        new THREE.MeshStandardMaterial({
          color: 0x0096c7,
          roughness: 0.28,
          metalness: 0.22,
          flatShading: true,
        })
      );
      mar.position.set(CICLO_DECORACION * 0.5, -9.8, -14.5);
      bloque.add(mar);

      // Crestas de olas animadas
      for (let w = 0; w < 6; w++) {
        const ola = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.8, 16, 6),
          new THREE.MeshStandardMaterial({
            color: w % 2 === 0 ? 0x00d4ff : 0xffffff,
            roughness: 0.35,
            flatShading: true,
          })
        );
        ola.rotation.z = Math.PI / 2;
        ola.position.set(10 + w * 18, -7.85, -12.4);
        ola.userData.yBase = -7.85;
        ola.userData.fase = w * 1.15;
        bloque.add(ola);
        olas.push(ola);
      }

      const arena = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 12, 3.2, 4.2),
        new THREE.MeshStandardMaterial({
          color: 0xffcb47,
          roughness: 0.85,
          flatShading: true,
        })
      );
      arena.position.set(CICLO_DECORACION * 0.5, -9.5, -10.4);
      bloque.add(arena);

      for (let n = 0; n < 5; n++) {
        const nube = crearNubeLowPoly(0xffffff, 1.5);
        nube.position.set(9 + n * 22, 9.2 + (n % 2) * 0.9, -15.5);
        bloque.add(nube);
      }
    } else {
      const marOscuro = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 12, 4.8, 5),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          roughness: 0.32,
          metalness: 0.38,
          flatShading: true,
        })
      );
      marOscuro.position.set(CICLO_DECORACION * 0.5, -9.8, -14.5);
      bloque.add(marOscuro);

      for (let w = 0; w < 6; w++) {
        const olaOscura = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 0.9, 16, 6),
          new THREE.MeshStandardMaterial({
            color: w % 2 === 0 ? 0x1e293b : 0x7f1d1d,
            roughness: 0.4,
            metalness: 0.3,
            flatShading: true,
          })
        );
        olaOscura.rotation.z = Math.PI / 2;
        olaOscura.position.set(10 + w * 18, -7.8, -12.3);
        olaOscura.userData.yBase = -7.8;
        olaOscura.userData.fase = w * 1.25;
        bloque.add(olaOscura);
        olas.push(olaOscura);
      }

      const cubierta = new THREE.Mesh(
        new THREE.BoxGeometry(CICLO_DECORACION + 12, 2.8, 4.0),
        new THREE.MeshStandardMaterial({
          color: 0x3b1808,
          roughness: 0.78,
          flatShading: true,
        })
      );
      cubierta.position.set(CICLO_DECORACION * 0.5, -9.5, -10.5);
      bloque.add(cubierta);

      for (let n = 0; n < 5; n++) {
        const nubeTormenta = crearNubeLowPoly(0x272038, 1.65);
        nubeTormenta.position.set(11 + n * 22, 9.2 + (n % 2) * 0.8, -15);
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
        fase: def.x * 0.19,
      });
    }

    grupo.add(bloque);
    bloques.push(bloque);
  }

  return { grupo, bloques, animables, olas, astro };
}

function crearNubeLowPoly(colorHex, escala = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.82,
    flatShading: true,
  });
  const esferas = [
    [0, 0, 0, 1.15],
    [-1.05, -0.2, 0.1, 0.85],
    [1.1, -0.15, -0.1, 0.9],
    [0.2, 0.38, 0.1, 0.8],
  ];
  for (const [x, y, z, r] of esferas) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat);
    m.position.set(x, y, z);
    g.add(m);
  }
  g.scale.setScalar(escala);
  return g;
}

function crearMotivoLowPoly(tipo, renderer) {
  const g = new THREE.Group();
  const matBlanco = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    flatShading: true,
  });
  const matAzulClaro = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.38,
    metalness: 0.1,
    flatShading: true,
  });
  const matTinta = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.4,
    metalness: 0.2,
    flatShading: true,
  });

  switch (tipo) {
    case 'florRosa': {
      const talloMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.55,
        flatShading: true,
      });
      const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.55, 7), talloMat);
      tallo.position.y = -0.75;
      g.add(tallo);
      for (const lado of [-1, 1]) {
        const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 5), talloMat);
        hoja.position.set(lado * 0.34, -0.75 + lado * 0.1, 0);
        hoja.rotation.z = -lado * 1.05;
        g.add(hoja);
      }
      const petaloMat = new THREE.MeshStandardMaterial({
        color: 0xff3b9a,
        emissive: 0x9d174d,
        emissiveIntensity: 0.18,
        roughness: 0.35,
        flatShading: true,
      });
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        const petalo = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.78, 6), petaloMat);
        petalo.position.set(Math.cos(ang) * 0.56, Math.sin(ang) * 0.56, 0);
        petalo.rotation.z = ang - Math.PI / 2;
        g.add(petalo);
      }
      const centroFlor = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.34, 1),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, flatShading: true })
      );
      g.add(centroFlor);
      break;
    }

    case 'dinero': {
      const verdeMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.45,
        flatShading: true,
      });
      const oroMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.65,
        roughness: 0.25,
        flatShading: true,
      });
      const billete = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.88, 0.12), matBlanco);
      billete.rotation.z = -0.15;
      g.add(billete);
      const marco = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.64, 0.14), verdeMat);
      marco.rotation.z = -0.15;
      g.add(marco);
      const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10), matBlanco);
      centro.rotation.x = Math.PI / 2;
      g.add(centro);
      for (const [cx, cy] of [
        [0.64, -0.38],
        [-0.58, 0.36],
      ]) {
        const moneda = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 10), oroMat);
        moneda.rotation.x = Math.PI / 2;
        moneda.position.set(cx, cy, 0.18);
        g.add(moneda);
      }
      break;
    }

    case 'cucaracha': {
      const corazaMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.32,
        metalness: 0.45,
        flatShading: true,
      });
      const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 6), corazaMat);
      cuerpo.scale.set(1.4, 0.62, 0.76);
      g.add(cuerpo);
      const brillo = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.1, 0.45), matAzulClaro);
      brillo.position.set(-0.08, 0.32, 0);
      g.add(brillo);
      const cabeza = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), matTinta);
      cabeza.position.set(0.75, 0.05, 0);
      g.add(cabeza);
      for (const lado of [-1, 1]) {
        for (let p = -1; p <= 1; p++) {
          const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.56, 5), matTinta);
          pata.position.set(p * 0.32, -0.28, lado * 0.42);
          pata.rotation.x = lado * 0.65;
          g.add(pata);
        }
        const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.7, 4), matTinta);
        antena.position.set(1.02, 0.22, lado * 0.14);
        antena.rotation.z = -0.95;
        antena.rotation.y = lado * 0.32;
        g.add(antena);
      }
      break;
    }

    case 'bolaMundo': {
      const oceanoMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        roughness: 0.35,
        metalness: 0.12,
        flatShading: true,
      });
      const tierraMat = new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        roughness: 0.6,
        flatShading: true,
      });
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 1), oceanoMat));
      const cont1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), tierraMat);
      cont1.position.set(-0.34, 0.3, 0.66);
      g.add(cont1);
      const cont2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), tierraMat);
      cont2.position.set(0.38, -0.24, 0.66);
      g.add(cont2);
      const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.14, 8), matBlanco);
      polo.position.y = 0.88;
      g.add(polo);
      const negroMat = new THREE.MeshBasicMaterial({ color: 0x050811 });
      const ecuador = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 6, 22), negroMat);
      ecuador.rotation.x = Math.PI / 2;
      g.add(ecuador);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 6, 22), negroMat));
      const aro = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 6, 22), negroMat);
      aro.rotation.y = Math.PI / 2;
      g.add(aro);
      break;
    }

    case 'reloj': {
      const oroMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.72,
        roughness: 0.25,
        flatShading: true,
      });
      const caja = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.24, 16), matBlanco);
      caja.rotation.x = Math.PI / 2;
      g.add(caja);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.1, 8, 18), oroMat));
      const anilla = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12), oroMat);
      anilla.position.y = 1.05;
      g.add(anilla);
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.07), matTinta);
      m1.position.set(0, 0.24, 0.15);
      g.add(m1);
      const m2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.08, 0.07),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, flatShading: true })
      );
      m2.position.set(0.19, 0, 0.15);
      g.add(m2);
      break;
    }

    case 'conejo': {
      const chalecoMat = new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.5,
        flatShading: true,
      });
      const rosaOreja = new THREE.MeshStandardMaterial({
        color: 0xf472b6,
        roughness: 0.5,
        flatShading: true,
      });
      const torso = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.05, 8), chalecoMat);
      torso.position.y = -0.38;
      g.add(torso);
      const pajarita = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.18, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, flatShading: true })
      );
      pajarita.position.set(0, 0.02, 0.36);
      g.add(pajarita);
      const cabeza = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), matBlanco);
      cabeza.position.y = 0.38;
      g.add(cabeza);
      for (const lado of [-1, 1]) {
        const oreja = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.96, 6), matBlanco);
        oreja.position.set(lado * 0.24, 1.06, 0);
        oreja.rotation.z = -lado * 0.18;
        g.add(oreja);
        const interior = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.65, 5), rosaOreja);
        interior.position.set(lado * 0.24, 1.02, 0.08);
        interior.rotation.z = -lado * 0.18;
        g.add(interior);
      }
      const nariz = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), rosaOreja);
      nariz.position.set(0, 0.35, 0.46);
      g.add(nariz);
      break;
    }

    case 'cartaCorazones': {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 360;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 256, 360);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 12;
      ctx.strokeRect(10, 10, 236, 340);
      ctx.fillStyle = '#e11d48';
      ctx.font = 'bold 46px Georgia, serif';
      ctx.fillText('A', 28, 62);
      ctx.fillText('♥', 26, 104);
      ctx.font = 'bold 130px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♥', 128, 185);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const carta = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 1.66, 0.12),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
      );
      carta.rotation.z = 0.12;
      g.add(carta);
      break;
    }

    case 'sombrero': {
      g.rotation.z = -0.14;
      const sombreroMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        roughness: 0.42,
        flatShading: true,
      });
      const cintaMat = new THREE.MeshStandardMaterial({
        color: 0xff3b9a,
        roughness: 0.38,
        flatShading: true,
      });
      const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 1.05, 10), sombreroMat);
      copa.position.y = 0.25;
      g.add(copa);
      const cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.5, 0.26, 10), cintaMat);
      cinta.position.y = -0.12;
      g.add(cinta);
      const ala = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.12, 12), matBlanco);
      ala.position.y = -0.3;
      g.add(ala);
      const tarjeta = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.05), matBlanco);
      tarjeta.position.set(0.46, 0.14, 0.3);
      tarjeta.rotation.z = 0.22;
      g.add(tarjeta);
      break;
    }

    case 'tetera': {
      const porcelana = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.28,
        metalness: 0.08,
        flatShading: true,
      });
      const cuerpo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), porcelana);
      cuerpo.scale.set(1.15, 0.88, 1.0);
      g.add(cuerpo);
      const banda = new THREE.Mesh(
        new THREE.TorusGeometry(0.74, 0.09, 6, 14),
        new THREE.MeshStandardMaterial({ color: 0xff3b9a, roughness: 0.35, flatShading: true })
      );
      banda.rotation.x = Math.PI / 2;
      g.add(banda);
      const asa = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 6, 12), matAzulClaro);
      asa.position.set(0.74, 0.06, 0);
      g.add(asa);
      const pitorro = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 6), matAzulClaro);
      pitorro.position.set(-0.84, 0.14, 0);
      pitorro.rotation.z = 0.95;
      g.add(pitorro);
      const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.2, 10), matAzulClaro);
      tapa.position.y = 0.65;
      g.add(tapa);
      break;
    }

    case 'lemaAlicia': {
      const c = document.createElement('canvas');
      c.width = 640;
      c.height = 170;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 640, 170);
      ctx.strokeStyle = '#ff3b9a';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 620, 150);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, 600, 130);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 36px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('«Arriba el capital,', 320, 62);
      ctx.fillText('abajo las flores»', 320, 114);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 1.05, 0.14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
      );
      g.add(placa);
      break;
    }

    case 'flotador': {
      const coralMat = new THREE.MeshStandardMaterial({
        color: 0xff4d6d,
        roughness: 0.25,
        flatShading: true,
      });
      const amarilloMat = new THREE.MeshStandardMaterial({
        color: 0xffd000,
        roughness: 0.25,
        flatShading: true,
      });
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.29, 10, 18), coralMat));
      const franja = new THREE.Mesh(
        new THREE.TorusGeometry(0.78, 0.305, 10, 8, Math.PI * 0.45),
        matBlanco
      );
      g.add(franja);
      const franja2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.78, 0.305, 10, 8, Math.PI * 0.45),
        amarilloMat
      );
      franja2.rotation.z = Math.PI;
      g.add(franja2);
      break;
    }

    case 'cremaSolar': {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 240;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffda29';
      ctx.fillRect(0, 0, 160, 240);
      ctx.fillStyle = '#ff6b00';
      ctx.beginPath();
      ctx.arc(80, 95, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0057b8';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SPF 50', 80, 175);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const bote = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 1.32, 0.38),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32 })
      );
      g.add(bote);
      const tapon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.24, 0.28, 10),
        new THREE.MeshStandardMaterial({ color: 0xff6b00, roughness: 0.35, flatShading: true })
      );
      tapon.position.y = 0.78;
      g.add(tapon);
      break;
    }

    case 'sombrilla': {
      g.rotation.z = 0.1;
      const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.05, 8), matBlanco);
      palo.position.y = -0.35;
      g.add(palo);
      const copa = new THREE.Mesh(
        new THREE.ConeGeometry(1.32, 0.62, 10),
        new THREE.MeshStandardMaterial({ color: 0xff4d6d, roughness: 0.4, flatShading: true })
      );
      copa.position.y = 0.72;
      g.add(copa);
      const copa2 = new THREE.Mesh(
        new THREE.ConeGeometry(1.33, 0.62, 5, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xffd000, roughness: 0.4, flatShading: true })
      );
      copa2.position.y = 0.728;
      g.add(copa2);
      const remate = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0x0096c7, flatShading: true })
      );
      remate.position.y = 1.06;
      g.add(remate);
      break;
    }

    case 'pelota': {
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.76, 1), matBlanco));
      g.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.78, 10, 6, 0, Math.PI * 0.65),
          new THREE.MeshStandardMaterial({ color: 0x0077b6, roughness: 0.25, flatShading: true })
        )
      );
      g.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.78, 10, 6, Math.PI, Math.PI * 0.65),
          new THREE.MeshStandardMaterial({ color: 0xffd000, roughness: 0.25, flatShading: true })
        )
      );
      g.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.78, 10, 6, Math.PI * 0.65, Math.PI * 0.35),
          new THREE.MeshStandardMaterial({ color: 0xff4d6d, roughness: 0.25, flatShading: true })
        )
      );
      break;
    }

    case 'chanclas': {
      for (const idx of [-1, 1]) {
        const par = new THREE.Group();
        par.position.set(idx * 0.42, idx * 0.12, 0);
        par.rotation.z = idx * 0.2;
        par.add(
          new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 1.15, 0.14),
            new THREE.MeshStandardMaterial({ color: 0x00d4ff, roughness: 0.45, flatShading: true })
          )
        );
        const tiraMat = new THREE.MeshStandardMaterial({
          color: 0xff6b00,
          roughness: 0.4,
          flatShading: true,
        });
        const tira1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.48, 6), tiraMat);
        tira1.position.set(-0.11, 0.14, 0.11);
        tira1.rotation.z = -0.45;
        par.add(tira1);
        const tira2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.48, 6), tiraMat);
        tira2.position.set(0.11, 0.14, 0.11);
        tira2.rotation.z = 0.45;
        par.add(tira2);
        g.add(par);
      }
      break;
    }

    case 'palmera': {
      const troncoMat = new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughness: 0.8,
        flatShading: true,
      });
      const hojaMat = new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        roughness: 0.48,
        flatShading: true,
      });
      for (let s = 0; s < 4; s++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.15 - s * 0.015, 0.18 - s * 0.015, 0.55, 7), troncoMat);
        seg.position.set(s * 0.09, -0.7 + s * 0.48, 0);
        seg.rotation.z = -0.14;
        g.add(seg);
      }
      for (let f = 0; f < 6; f++) {
        const ang = (f * Math.PI * 2) / 6;
        const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.25, 5), hojaMat);
        hoja.position.set(0.32 + Math.cos(ang) * 0.52, 1.0 + Math.sin(ang) * 0.18, Math.sin(ang) * 0.45);
        hoja.rotation.z = -Math.cos(ang) * 1.15;
        hoja.rotation.x = Math.sin(ang) * 0.9;
        g.add(hoja);
      }
      break;
    }

    case 'calavera': {
      const huesoMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.5,
        flatShading: true,
      });
      const ojoFuegoMat = new THREE.MeshStandardMaterial({
        color: 0xff1e2d,
        emissive: 0xdc2626,
        emissiveIntensity: 0.9,
        flatShading: true,
      });
      const cráneo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.64, 1), huesoMat);
      cráneo.position.y = 0.18;
      g.add(cráneo);
      const mandibula = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.38, 0.46), huesoMat);
      mandibula.position.set(0, -0.3, 0.06);
      g.add(mandibula);
      for (const sx of [-0.21, 0.21]) {
        const ojo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), ojoFuegoMat);
        ojo.position.set(sx, 0.18, 0.54);
        g.add(ojo);
      }
      for (const rot of [-0.65, 0.65]) {
        const hueso = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.75, 7), huesoMat);
        hueso.rotation.z = rot;
        hueso.position.set(0, -0.38, -0.22);
        g.add(hueso);
      }
      break;
    }

    case 'ancla': {
      const hierroMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.85,
        roughness: 0.26,
        flatShading: true,
      });
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.65, 8), hierroMat));
      const barra = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 0.16), hierroMat);
      barra.position.y = 0.44;
      g.add(barra);
      const arco = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 7, 14, Math.PI), hierroMat);
      arco.rotation.z = Math.PI;
      arco.position.y = -0.25;
      g.add(arco);
      const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12), hierroMat);
      argolla.position.y = 0.96;
      g.add(argolla);
      break;
    }

    case 'rayo': {
      const rayoMat = new THREE.MeshStandardMaterial({
        color: 0xff2a2a,
        emissive: 0xff4500,
        emissiveIntensity: 0.85,
        roughness: 0.2,
        flatShading: true,
      });
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.05, 0.16), rayoMat);
      seg1.position.set(0.14, 0.48, 0);
      seg1.rotation.z = -0.45;
      g.add(seg1);
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.16), rayoMat);
      seg2.position.set(-0.1, -0.4, 0);
      seg2.rotation.z = -0.5;
      g.add(seg2);
      break;
    }

    case 'barcoPirata': {
      g.rotation.z = 0.14;
      const maderaOscura = new THREE.MeshStandardMaterial({
        color: 0x5c240a,
        roughness: 0.72,
        flatShading: true,
      });
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#141722';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#ef233c';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 236, 236);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(128, 108, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef233c';
      ctx.beginPath();
      ctx.arc(112, 102, 10, 0, Math.PI * 2);
      ctx.arc(144, 102, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(72, 186);
      ctx.lineTo(184, 146);
      ctx.moveTo(184, 186);
      ctx.lineTo(72, 146);
      ctx.stroke();
      const velaTex = new THREE.CanvasTexture(c);
      velaTex.colorSpace = THREE.SRGBColorSpace;
      velaTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

      const velaMat = new THREE.MeshStandardMaterial({ map: velaTex, roughness: 0.65 });
      const rojoMat = new THREE.MeshStandardMaterial({
        color: 0xef233c,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.45,
        roughness: 0.4,
        flatShading: true,
      });
      const casco = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.72, 0.75, 7), maderaOscura);
      casco.scale.set(1.7, 1, 0.65);
      casco.position.y = -0.4;
      g.add(casco);
      const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.05, 6), maderaOscura);
      mastil.position.y = 0.62;
      g.add(mastil);
      const vela = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.08, 0.08), velaMat);
      vela.position.set(0, 0.68, 0.06);
      g.add(vela);
      const bandera = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 4), rojoMat);
      bandera.rotation.z = -Math.PI / 2;
      bandera.position.set(0.28, 1.65, 0);
      g.add(bandera);
      break;
    }

    case 'sirena': {
      const cola = new THREE.Mesh(
        new THREE.ConeGeometry(0.36, 1.25, 7),
        new THREE.MeshStandardMaterial({
          color: 0x14b8a6,
          metalness: 0.35,
          roughness: 0.3,
          flatShading: true,
        })
      );
      cola.position.y = -0.5;
      cola.rotation.z = Math.PI + 0.25;
      g.add(cola);
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.26, 0.6, 7),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, flatShading: true })
      );
      torso.position.y = 0.28;
      g.add(torso);
      const cabeza = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.27, 0),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55, flatShading: true })
      );
      cabeza.position.y = 0.72;
      g.add(cabeza);
      const pelo = new THREE.Mesh(
        new THREE.ConeGeometry(0.34, 0.64, 6),
        new THREE.MeshStandardMaterial({
          color: 0xef233c,
          emissive: 0x7f1d1d,
          emissiveIntensity: 0.3,
          roughness: 0.45,
          flatShading: true,
        })
      );
      pelo.position.set(-0.16, 0.64, -0.05);
      pelo.rotation.z = 0.45;
      g.add(pelo);
      break;
    }

    case 'barrilPirata': {
      const madera = new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughness: 0.68,
        flatShading: true,
      });
      const aroMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.78,
        roughness: 0.28,
        flatShading: true,
      });
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.54, 1.24, 10), madera));
      for (const y of [-0.34, 0.34]) {
        const aro = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 14), aroMat);
        aro.rotation.x = Math.PI / 2;
        aro.position.y = y;
        g.add(aro);
      }
      const marca = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({ color: 0xef233c, flatShading: true })
      );
      marca.position.set(0, 0, 0.58);
      g.add(marca);
      break;
    }

    case 'garraDiablo': {
      const rocaMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.35,
        roughness: 0.48,
        flatShading: true,
      });
      const garraMat = new THREE.MeshStandardMaterial({
        color: 0xef233c,
        emissive: 0x991b1b,
        emissiveIntensity: 0.55,
        metalness: 0.55,
        roughness: 0.28,
        flatShading: true,
      });
      const base = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.9, 6), rocaMat);
      base.position.y = -0.55;
      g.add(base);
      const inclinaciones = [-0.45, 0, 0.45];
      const alturas = [1.25, 1.55, 1.2];
      for (let i = 0; i < 3; i++) {
        const pua = new THREE.Mesh(new THREE.ConeGeometry(0.22, alturas[i], 5), garraMat);
        pua.position.set((i - 1) * 0.42, 0.35, 0);
        pua.rotation.z = -inclinaciones[i];
        g.add(pua);
      }
      break;
    }

    /* Motivos artesanales estilo pintura de cera para la Fase 2: Aura (marc) */
    case 'ninoCera': {
      const tex = crearTexturaCartulinaCera(renderer, 256, 300, '#141418', '#ffffff', (ctx) => {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Cabeza
        ctx.beginPath();
        ctx.arc(128, 86, 40, 0, Math.PI * 2);
        ctx.stroke();
        // Ojos y sonrisa
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(114, 80, 7, 0, Math.PI * 2);
        ctx.arc(142, 80, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(128, 88, 19, 0.2, Math.PI - 0.2);
        ctx.stroke();
        // Cuerpo y extremidades infantiles
        ctx.beginPath();
        ctx.moveTo(128, 126);
        ctx.lineTo(128, 210);
        ctx.moveTo(74, 152);
        ctx.lineTo(128, 138);
        ctx.lineTo(182, 148);
        ctx.moveTo(128, 210);
        ctx.lineTo(86, 268);
        ctx.moveTo(128, 210);
        ctx.lineTo(170, 268);
        ctx.stroke();
        // Corazón rojo de cera
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(192, 92, 15, 0, Math.PI * 2);
        ctx.arc(216, 92, 15, 0, Math.PI * 2);
        ctx.moveTo(178, 98);
        ctx.lineTo(204, 132);
        ctx.lineTo(230, 98);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(182, 148);
        ctx.quadraticCurveTo(196, 136, 204, 132);
        ctx.stroke();
      });
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 1.85, 0.14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
      );
      placa.rotation.z = -0.08;
      g.add(placa);
      break;
    }

    case 'guitarraSilla': {
      const tex = crearTexturaCartulinaCera(renderer, 280, 300, '#141418', '#ef4444', (ctx) => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Silla dibujada en blanco
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(74, 88);
        ctx.lineTo(74, 264);
        ctx.moveTo(74, 184);
        ctx.lineTo(198, 184);
        ctx.lineTo(198, 264);
        ctx.moveTo(74, 114);
        ctx.lineTo(132, 114);
        ctx.stroke();
        // Guitarra apoyada en rojo y blanco
        ctx.save();
        ctx.translate(154, 142);
        ctx.rotate(-0.32);
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, 42, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141418';
        ctx.beginPath();
        ctx.arc(0, 12, 11, 0, Math.PI * 2);
        ctx.fill();
        // Mástil y clavijero
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(0, -108);
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-13, -124, 26, 22);
        ctx.restore();
      });
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.88, 0.14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
      );
      placa.rotation.z = 0.06;
      g.add(placa);
      break;
    }

    case 'bucleTemporal': {
      const tex = crearTexturaCartulinaCera(renderer, 300, 220, '#991b1b', '#ffffff', (ctx) => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Bucle infinito con trazo doble blanco y negro tipo cera
        ctx.strokeStyle = '#0f0f14';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(150, 110);
        ctx.bezierCurveTo(100, 24, 28, 42, 34, 110);
        ctx.bezierCurveTo(40, 178, 100, 196, 150, 110);
        ctx.bezierCurveTo(200, 24, 272, 42, 266, 110);
        ctx.bezierCurveTo(260, 178, 200, 196, 150, 110);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.stroke();

        // Pequeños trazos de movimiento
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(150, 110, 74, -0.5, 0.45);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(150, 110, 74, Math.PI - 0.5, Math.PI + 0.45);
        ctx.stroke();
      });
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.4, 0.14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
      );
      placa.rotation.z = -0.1;
      g.add(placa);
      break;
    }

    case 'tornadoCera': {
      const tex = crearTexturaCartulinaCera(renderer, 250, 300, '#141418', '#ffffff', (ctx) => {
        ctx.lineCap = 'round';
        const anillos = [
          { y: 54, rx: 86, ry: 20, color: '#ffffff', w: 11 },
          { y: 92, rx: 70, ry: 17, color: '#ef4444', w: 10 },
          { y: 128, rx: 56, ry: 15, color: '#ffffff', w: 9 },
          { y: 162, rx: 43, ry: 13, color: '#ef4444', w: 9 },
          { y: 196, rx: 32, ry: 11, color: '#ffffff', w: 8 },
          { y: 228, rx: 22, ry: 8, color: '#ef4444', w: 7 },
          { y: 256, rx: 12, ry: 5, color: '#ffffff', w: 6 },
        ];
        for (const a of anillos) {
          ctx.strokeStyle = a.color;
          ctx.lineWidth = a.w;
          ctx.beginPath();
          ctx.ellipse(125 + Math.sin(a.y * 0.04) * 14, a.y, a.rx, a.ry, -0.06, 0, Math.PI * 1.85);
          ctx.stroke();
        }
      });
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.92, 0.14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
      );
      placa.rotation.z = 0.09;
      g.add(placa);
      break;
    }

    case 'notaCera': {
      const tex = crearTexturaCartulinaCera(renderer, 260, 260, '#991b1b', '#0f0f14', (ctx) => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Doble corchea gruesa blanca y roja
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.ellipse(76, 192, 30, 22, -0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(180, 174, 30, 22, -0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(100, 186);
        ctx.lineTo(100, 68);
        ctx.lineTo(204, 48);
        ctx.lineTo(204, 168);
        ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(102, 92);
        ctx.lineTo(202, 72);
        ctx.stroke();
      });
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.6, 0.14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
      );
      placa.rotation.z = -0.14;
      g.add(placa);
      break;
    }

    case 'fotoRecuerdo': {
      const tex = crearTexturaCartulinaCera(renderer, 240, 280, '#ffffff', '#141418', (ctx) => {
        // Marco tipo polaroid con garabato rojo/blanco/negro dentro
        ctx.fillStyle = '#141418';
        ctx.fillRect(22, 22, 196, 182);
        // Paisaje de recuerdo dibujado con cera
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(162, 74, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(32, 164);
        ctx.lineTo(86, 118);
        ctx.lineTo(132, 152);
        ctx.lineTo(182, 108);
        ctx.lineTo(208, 138);
        ctx.stroke();
        // Rayas de pie de foto
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(46, 236);
        ctx.lineTo(148, 236);
        ctx.moveTo(166, 236);
        ctx.lineTo(192, 236);
        ctx.stroke();
      });
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.75, 0.14),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 })
      );
      placa.rotation.z = 0.13;
      g.add(placa);
      break;
    }

    case 'bocadilloPensamiento': {
      const c = document.createElement('canvas');
      c.width = 280;
      c.height = 240;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, 0, 280, 240);
      // Nube de pensamiento blanca con contorno negro grueso
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f0f14';
      ctx.lineWidth = 10;
      const bolitas = [
        [90, 96, 46],
        [142, 74, 52],
        [194, 98, 44],
        [168, 130, 42],
        [114, 128, 42],
      ];
      for (const [bx, by, br] of bolitas) {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Relleno interior limpio para unir la nube
      ctx.beginPath();
      for (const [bx, by, br] of bolitas) {
        ctx.moveTo(bx + br - 4, by);
        ctx.arc(bx, by, br - 4, 0, Math.PI * 2);
      }
      ctx.fill();
      // Puntitos inferiores del pensamiento
      for (const [dx, dy, dr] of [
        [92, 186, 15],
        [64, 214, 10],
      ]) {
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Garabato musical rojo dentro del pensamiento
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(106, 112);
      ctx.quadraticCurveTo(132, 74, 152, 108);
      ctx.quadraticCurveTo(168, 132, 186, 94);
      ctx.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const placa = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.5, 0.12),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 })
      );
      placa.rotation.z = -0.07;
      g.add(placa);
      break;
    }
  }

  return g;
}

function crearTexturaCartulinaCera(renderer, w, h, fondo, borde, dibujarFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = borde;
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.strokeRect(10, 10, w - 20, h - 20);
  dibujarFn(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function crearTexturaMuralCeraAura(renderer) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, c.width, c.height);

  // Textura sutil de trazos de cera roja más oscura/clara
  for (let i = 0; i < 42; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(153, 27, 27, 0.55)' : 'rgba(220, 38, 38, 0.45)';
    ctx.lineWidth = 14 + (i % 5) * 4;
    ctx.lineCap = 'round';
    const x = (i * 73) % 1024;
    const y = (i * 97) % 512;
    ctx.beginPath();
    ctx.moveTo(x - 45, y + 18);
    ctx.lineTo(x + 65, y - 16);
    ctx.stroke();
  }

  // Garabatos y símbolos de cera en blanco y negro (bucles, estrellas, ondas, notas)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 16; i++) {
    const cx = 42 + ((i * 127) % 940);
    const cy = 58 + ((i * 179) % 396);
    const esBlanco = i % 2 === 0;
    ctx.strokeStyle = esBlanco ? 'rgba(255, 255, 255, 0.45)' : 'rgba(15, 15, 20, 0.52)';
    ctx.lineWidth = 5;
    if (i % 4 === 0) {
      // Espiral / bucle
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 1.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 2, cy, 12, Math.PI * 0.3, Math.PI * 2.1);
      ctx.stroke();
    } else if (i % 4 === 1) {
      // Estrella dibujada a mano
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22);
      ctx.lineTo(cx, cy + 22);
      ctx.moveTo(cx - 22, cy);
      ctx.lineTo(cx + 22, cy);
      ctx.moveTo(cx - 14, cy - 14);
      ctx.lineTo(cx + 14, cy + 14);
      ctx.stroke();
    } else if (i % 4 === 2) {
      // Garabato zig-zag
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy + 10);
      ctx.lineTo(cx - 14, cy - 14);
      ctx.lineTo(cx + 4, cy + 12);
      ctx.lineTo(cx + 22, cy - 12);
      ctx.lineTo(cx + 38, cy + 8);
      ctx.stroke();
    } else {
      // Pequeño corazón / nota simple
      ctx.beginPath();
      ctx.arc(cx - 8, cy + 10, 9, 0, Math.PI * 2);
      ctx.moveTo(cx + 1, cy + 10);
      ctx.lineTo(cx + 1, cy - 20);
      ctx.lineTo(cx + 18, cy - 14);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}
