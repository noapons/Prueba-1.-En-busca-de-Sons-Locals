import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CONFIG, obtenerYLinea } from './config.js';

const CICLO_DECORACION = 78;

const PATRON_DECORACIONES = [
  { tipo: 'florRosa', x: 5, y: -6.4, z: -4.8, escala: 1.05 },
  { tipo: 'bolaMundo', x: 13, y: 6.4, z: -6.5, escala: 1.1 },
  { tipo: 'dinero', x: 20, y: -6.3, z: -5.4, escala: 1.0 },
  { tipo: 'reloj', x: 27, y: 6.6, z: -6.0, escala: 1.0 },
  { tipo: 'cucaracha', x: 33, y: -6.7, z: -4.6, escala: 1.0 },
  { tipo: 'conejo', x: 41, y: -6.1, z: -5.8, escala: 1.05 },
  { tipo: 'cartaCorazones', x: 48, y: 6.3, z: -5.6, escala: 1.0 },
  { tipo: 'sombrero', x: 56, y: 6.5, z: -6.2, escala: 1.05 },
  { tipo: 'tetera', x: 64, y: -6.2, z: -5.5, escala: 1.05 },
  { tipo: 'florRosa', x: 71, y: 6.2, z: -6.4, escala: 0.95 },
];

export function crearEscena3D(renderer, isSoftwareGl) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.colores.cieloFondo);
  scene.fog = new THREE.Fog(CONFIG.colores.niebla, 30, 74);

  // Entorno de estudio procedural para reflejos PBR
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  // Iluminación equilibrada cálida/fría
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

  // Pentagrama 3D de 5 líneas
  const grupoPentagrama = crearPentagrama3D();
  scene.add(grupoPentagrama.grupo);

  // Meta final de Sanspok
  const meta = crearMeta3D(renderer);
  scene.add(meta);

  // Nubes y colinas low-poly + los 9 motivos inspirados en Alicia
  const decoraciones = crearDecoracionesWonderland3D();
  scene.add(decoraciones.grupo);

  function actualizar(distanciaRecorrida, tiempo, lineaActivaJugador) {
    // Seguir con la luz principal al jugador para sombras consistentes
    luzPrincipal.position.set(distanciaRecorrida + 8, 15, 18);
    luzPrincipal.target.position.set(distanciaRecorrida + 3, 0, 0);
    luzPrincipal.target.updateMatrixWorld();

    // Resaltar sutilmente la línea activa de Josep
    grupoPentagrama.resaltadorLinea.position.y = obtenerYLinea(lineaActivaJugador);
    grupoPentagrama.resaltadorLinea.position.x = distanciaRecorrida;

    // Reciclar decoraciones y nubes en paralaje alrededor de la cámara
    const baseCiclo =
      Math.floor((distanciaRecorrida - 24) / CICLO_DECORACION) * CICLO_DECORACION;

    for (const bloque of decoraciones.bloques) {
      const idx = decoraciones.bloques.indexOf(bloque);
      bloque.position.x = baseCiclo + idx * CICLO_DECORACION;
    }

    for (const item of decoraciones.animables) {
      item.mesh.position.y =
        item.yBase + Math.sin(tiempo * 1.35 + item.fase) * 0.22;
      item.mesh.rotation.y = item.rotYBase + Math.sin(tiempo * 0.7 + item.fase) * 0.14;
    }
  }

  function destruir() {
    envTex.dispose();
    scene.traverse((obj) => {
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

  return { scene, actualizar, destruir };
}

function crearPentagrama3D() {
  const grupo = new THREE.Group();
  const largoTotal = CONFIG.nivel.distanciaMeta + 80;
  const centroX = CONFIG.nivel.distanciaMeta * 0.5 + 10;

  // Banda blanca translúcida detrás del pentagrama para legibilidad total
  const bandaGeo = new THREE.PlaneGeometry(largoTotal, 10.4);
  const bandaMat = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.pentagramaBanda,
    roughness: 0.9,
    metalness: 0.0,
    transparent: true,
    opacity: 0.84,
  });
  const banda = new THREE.Mesh(bandaGeo, bandaMat);
  banda.position.set(centroX, 0, CONFIG.escenario.fondoZ);
  banda.receiveShadow = true;
  grupo.add(banda);

  // 5 rieles cilíndricos horizontales del pentagrama
  const rielGeo = new THREE.CylinderGeometry(
    CONFIG.escenario.radioLinea,
    CONFIG.escenario.radioLinea,
    largoTotal,
    10
  );
  rielGeo.rotateZ(Math.PI / 2);
  const rielMat = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.pentagramaLinea,
    roughness: 0.45,
    metalness: 0.2,
    flatShading: true,
  });

  for (let i = 0; i < CONFIG.escenario.lineasPentagrama; i++) {
    const riel = new THREE.Mesh(rielGeo, rielMat);
    riel.position.set(centroX, obtenerYLinea(i), -0.22);
    grupo.add(riel);
  }

  // Guía sutil en la línea actual de Josep
  const resaltadorGeo = new THREE.CylinderGeometry(0.085, 0.085, 22, 10);
  resaltadorGeo.rotateZ(Math.PI / 2);
  const resaltadorMat = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.pentagramaActivo,
    emissive: CONFIG.colores.pentagramaActivo,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    transparent: true,
    opacity: 0.55,
  });
  const resaltadorLinea = new THREE.Mesh(resaltadorGeo, resaltadorMat);
  resaltadorLinea.position.set(0, 0, -0.18);
  grupo.add(resaltadorLinea);

  // Líneas verticales de compás instanciadas
  const sep = CONFIG.escenario.separacionCompas;
  const cantidadCompases = Math.ceil(largoTotal / sep);
  const alturaPentagrama =
    (CONFIG.escenario.lineasPentagrama - 1) * CONFIG.escenario.espacioEntreLineas;
  const compasGeo = new THREE.BoxGeometry(0.09, alturaPentagrama, 0.08);
  const compasMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.6,
    metalness: 0.1,
  });
  const compasesMesh = new THREE.InstancedMesh(compasGeo, compasMat, cantidadCompases);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < cantidadCompases; i++) {
    dummy.position.set(-10 + i * sep, 0, -0.34);
    dummy.updateMatrix();
    compasesMesh.setMatrixAt(i, dummy.matrix);
  }
  compasesMesh.instanceMatrix.needsUpdate = true;
  compasesMesh.frustumCulled = false;
  grupo.add(compasesMesh);

  return { grupo, resaltadorLinea };
}

function crearMeta3D(renderer) {
  const grupo = new THREE.Group();
  grupo.position.set(CONFIG.nivel.distanciaMeta, 0, 0);

  const pilarMat = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.tintaOscura,
    roughness: 0.4,
    metalness: 0.3,
    flatShading: true,
  });
  const oroMat = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.metaDorado,
    roughness: 0.25,
    metalness: 0.75,
    flatShading: true,
  });

  // Doble barra musical en 3D
  const pilarFino = new THREE.Mesh(new THREE.BoxGeometry(0.24, 10.6, 0.35), pilarMat);
  pilarFino.position.set(-0.55, 0, 0);
  grupo.add(pilarFino);

  const pilarGrueso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 10.8, 0.42), pilarMat);
  pilarGrueso.position.set(0.15, 0, 0);
  grupo.add(pilarGrueso);

  // Remates dorados
  for (const x of [-0.55, 0.15]) {
    const remate = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), oroMat);
    remate.position.set(x, 5.65, 0);
    grupo.add(remate);
  }

  // Cartel de meta con textura procedural nítida
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#102a43';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#102a43';
  ctx.font = 'bold 46px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('META · SANSPOC', 256, 66);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const cartel = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 1.1, 0.26),
    new THREE.MeshStandardMaterial({ map: textura, roughness: 0.35, metalness: 0.1 })
  );
  cartel.position.set(-0.2, 6.45, 0.15);
  grupo.add(cartel);

  // Banderines en cada una de las 5 líneas
  const matNaranja = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.mandarina,
    roughness: 0.4,
    flatShading: true,
  });
  const matAzul = new THREE.MeshStandardMaterial({
    color: CONFIG.colores.azulAcento,
    roughness: 0.4,
    flatShading: true,
  });
  for (let i = 0; i < CONFIG.escenario.lineasPentagrama; i++) {
    const banderin = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.55, 5),
      i % 2 === 0 ? matNaranja : matAzul
    );
    banderin.rotation.z = Math.PI / 2;
    banderin.position.set(-0.95, obtenerYLinea(i), 0.12);
    grupo.add(banderin);
  }

  return grupo;
}

function crearDecoracionesWonderland3D() {
  const grupo = new THREE.Group();
  const bloques = [];
  const animables = [];

  // Dos bloques repetidos de 78 unidades que se reciclan delante de la cámara
  for (let b = 0; b < 2; b++) {
    const bloque = new THREE.Group();

    // Colinas low-poly blancas y azul claro en el suelo lejano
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

    // Nubes blancas low-poly en la parte superior
    for (let n = 0; n < 4; n++) {
      const nube = crearNubeLowPoly();
      nube.position.set(8 + n * 19, 7.6 + (n % 2) * 0.9, -11);
      bloque.add(nube);
    }

    // Los 9 motivos inspirados en Alicia
    for (const def of PATRON_DECORACIONES) {
      const mesh = crearMotivoLowPoly(def.tipo);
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

  return { grupo, bloques, animables };
}

function crearNubeLowPoly() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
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

function crearMotivoLowPoly(tipo) {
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
      const centro = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), matBlanco);
      g.add(centro);
      break;
    }

    case 'dinero': {
      const billete = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.78, 0.1), matBlanco);
      billete.rotation.z = -0.18;
      g.add(billete);

      const marco = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.54, 0.12), matAzulClaro);
      marco.rotation.z = -0.18;
      g.add(marco);

      const monedaMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        metalness: 0.45,
        roughness: 0.35,
        flatShading: true,
      });
      const moneda = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 8), monedaMat);
      moneda.rotation.x = Math.PI / 2;
      moneda.position.set(0.55, -0.35, 0.16);
      g.add(moneda);
      break;
    }

    case 'cucaracha': {
      const cuerpoMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.65,
        flatShading: true,
      });
      const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 7, 5), cuerpoMat);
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
      // Bola del mundo con anillos de trazo negro
      const globo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), matAzulClaro);
      g.add(globo);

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

      const meridiano = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.04, 6, 18), negroMat);
      g.add(meridiano);

      const aroExterno = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.045, 6, 18), negroMat);
      aroExterno.rotation.y = Math.PI / 2;
      g.add(aroExterno);
      break;
    }

    case 'reloj': {
      const caja = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.22, 12), matBlanco);
      caja.rotation.x = Math.PI / 2;
      g.add(caja);

      const bisel = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 14), matTinta);
      g.add(bisel);

      const anilla = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 6, 10), matTinta);
      anilla.position.y = 0.92;
      g.add(anilla);

      const manecilla1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.06), matTinta);
      manecilla1.position.set(0, 0.2, 0.14);
      g.add(manecilla1);

      const manecilla2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.06), matTinta);
      manecilla2.position.set(0.16, 0, 0.14);
      g.add(manecilla2);
      break;
    }

    case 'conejo': {
      // Conejo geométrico original en blanco y chaleco azul claro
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
      const lobuloIzq = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), corazonMat);
      lobuloIzq.position.set(-0.12, 0.1, 0.09);
      g.add(lobuloIzq);
      const lobuloDer = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), corazonMat);
      lobuloDer.position.set(0.12, 0.1, 0.09);
      g.add(lobuloDer);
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
  }

  return g;
}
