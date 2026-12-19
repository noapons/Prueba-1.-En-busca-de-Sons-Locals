import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearJugador3D } from './jugador.js';

const _dummy = new THREE.Object3D();

const DISCOS_ESCENA = [
  { nombre: 'Sanspok', color: 0xec4899, colorHex: '#ec4899', x: -1.68, y: 0.72, z: 0.0, fase: 0.0, giro: 1 },
  { nombre: 'marc', color: 0xdc2626, colorHex: '#dc2626', x: -1.6, y: -0.52, z: 0.0, fase: 1.57, giro: -1 },
  { nombre: 'ANDY BBY', color: 0xf59e0b, colorHex: '#f59e0b', x: 1.68, y: 0.72, z: 0.0, fase: 0.78, giro: -1 },
  { nombre: 'Linòpia', color: 0xc084fc, colorHex: '#c084fc', x: 1.6, y: -0.52, z: 0.0, fase: 2.35, giro: 1 },
];

const COLORES_CONFETI = [0xffdb49, 0x38b6ff, 0xec4899, 0xdc2626, 0xf59e0b, 0xc084fc, 0x16a34a];

function detectarSoftwareGl() {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function crearTexturaVinilo(colorHex, maxAnisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#141821';
  ctx.fillRect(0, 0, size, size);

  // Surcos concéntricos con leve brillo diagonal
  for (let r = 122; r >= 54; r -= 4) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 8 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Brillo especular de vinilo
  const grad = ctx.createConicGradient(-0.6, cx, cy);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.22)');
  grad.addColorStop(0.12, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  grad.addColorStop(0.62, 'rgba(255,255,255,0)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.22)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  // Etiqueta central del artista
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.fillStyle = colorHex;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Anillo interior fino
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.24)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Agujero central del disco
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#141821';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  return tex;
}

function crearTexturaSombraContacto() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, 'rgba(13, 60, 105, 0.48)');
  grad.addColorStop(0.55, 'rgba(13, 60, 105, 0.18)');
  grad.addColorStop(1, 'rgba(13, 60, 105, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearDiscoVinilo3D(info, maxAnisotropy) {
  const grupo = new THREE.Group();

  const tex = crearTexturaVinilo(info.colorHex, maxAnisotropy);
  const matCara = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.24,
    metalness: 0.35,
  });
  const matCanto = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.2,
    metalness: 0.55,
  });
  const matAro = new THREE.MeshStandardMaterial({
    color: info.color,
    roughness: 0.36,
    metalness: 0.22,
  });

  // Cuerpo del vinilo orientado hacia cámara (+Z)
  const cuerpo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.055, 36),
    [matCanto, matCara, matCara]
  );
  cuerpo.rotation.x = Math.PI / 2;
  cuerpo.castShadow = true;
  grupo.add(cuerpo);

  // Bisel colorido y fino perfil oscuro para que los 4 colores destaquen sobre el fondo amarillo
  const perfil = new THREE.Mesh(
    new THREE.TorusGeometry(0.485, 0.012, 8, 36),
    matCanto
  );
  grupo.add(perfil);
  const bisel = new THREE.Mesh(new THREE.TorusGeometry(0.466, 0.022, 8, 36), matAro);
  grupo.add(bisel);

  // Botón brillante en el centro
  const aroCentro = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.012, 6, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.2 })
  );
  aroCentro.position.z = 0.028;
  grupo.add(aroCentro);

  return { grupo, textura: tex };
}

export function crearCelebracion3D(contenedor) {
  if (!contenedor) {
    return {
      iniciar() {},
      detener() {},
      destruir() {},
    };
  }

  const isSoftwareGl = detectarSoftwareGl();
  let renderer = null;
  let scene = null;
  let camera = null;
  let josep = null;
  let discos = [];
  let sombraContacto = null;
  let confetiMesh = null;
  let confetiDatos = [];
  let texSombra = null;
  let texturasDiscos = [];
  let envRT = null;

  let inicializado = false;
  let activo = false;
  let frameId = 0;
  let tiempo = 0;
  let ultimoMs = 0;
  let resizeObserver = null;

  function ajustarTamano() {
    if (!renderer || !camera || !contenedor) return;
    const rect = contenedor.getBoundingClientRect();
    const w = Math.max(180, Math.floor(rect.width));
    const h = Math.max(135, Math.floor(rect.height));
    camera.aspect = w / h;
    // Asegurar que Josep (con su sombrero saltando) y los 4 discos (2 a cada lado) entren siempre completos
    const factorZ = camera.aspect < 1.25 ? 1.25 / Math.max(0.75, camera.aspect) : 1;
    camera.position.z = 6.1 * factorZ;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (activo && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  function inicializar() {
    if (inicializado) return;
    inicializado = true;

    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'josep-celebracion-canvas';
    contenedor.replaceChildren(renderer.domElement);

    scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    camera = new THREE.PerspectiveCamera(40, 4 / 3, 0.2, 30);
    camera.position.set(0, 0.48, 6.1);
    camera.lookAt(0, 0.14, 0);

    // Iluminación de concierto cálida/fría
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0xf59e0b, 1.05);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffbeb, 1.85);
    key.position.set(3.2, 5.5, 4.8);
    key.castShadow = !isSoftwareGl;
    if (key.castShadow) {
      key.shadow.mapSize.set(512, 512);
      key.shadow.camera.left = -3;
      key.shadow.camera.right = 3;
      key.shadow.camera.top = 3;
      key.shadow.camera.bottom = -2;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rim.position.set(-4.0, 2.2, -3.5);
    scene.add(rim);

    // Pequeño escenario/pedestal circular de concierto
    const escenarioMat = new THREE.MeshStandardMaterial({
      color: 0x38b6ff,
      roughness: 0.32,
      metalness: 0.25,
    });
    const escenario = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.24, 0.18, 28),
      escenarioMat
    );
    escenario.position.set(0, -1.04, 0);
    escenario.receiveShadow = true;
    scene.add(escenario);

    const ribete = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.032, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0x0d8bd9, roughness: 0.25, metalness: 0.45 })
    );
    ribete.rotation.x = Math.PI / 2;
    ribete.position.set(0, -0.95, 0);
    scene.add(ribete);

    // Sombra de contacto suave bajo Josep que reacciona al salto
    texSombra = crearTexturaSombraContacto();
    sombraContacto = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 1.45),
      new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false, opacity: 0.62 })
    );
    sombraContacto.rotation.x = -Math.PI / 2;
    sombraContacto.position.set(0, -0.942, 0);
    scene.add(sombraContacto);

    // Reutilizar EXACTAMENTE el modelo original 3D de Josep Il·lusió
    josep = crearJugador3D(scene);
    josep.grupo.position.set(0, -0.02, 0);
    josep.grupo.scale.setScalar(1.04);
    // Girar el frente (+X) hacia la cámara (+Z) para ver sus gafas, bigote y sombrero
    josep.modelo.rotation.y = -Math.PI / 2;

    // 4 discos simétricos alrededor: 2 a la izquierda y 2 a la derecha
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    discos = DISCOS_ESCENA.map((info) => {
      const { grupo, textura } = crearDiscoVinilo3D(info, maxAniso);
      grupo.position.set(info.x, info.y, info.z);
      scene.add(grupo);
      texturasDiscos.push(textura);
      return { info, grupo };
    });

    // Confeti festivo 3D (InstancedMesh sin asignaciones en el bucle)
    const totalConfeti = 34;
    const geomConfeti = new THREE.PlaneGeometry(0.11, 0.065);
    const matConfeti = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    confetiMesh = new THREE.InstancedMesh(geomConfeti, matConfeti, totalConfeti);
    confetiMesh.frustumCulled = false;
    confetiDatos = [];
    const colorTmp = new THREE.Color();
    for (let i = 0; i < totalConfeti; i++) {
      confetiDatos.push({
        x: (Math.random() - 0.5) * 4.4,
        y: Math.random() * 2.8 - 1.0,
        z: (Math.random() - 0.5) * 1.4 - 0.25,
        velY: 0.45 + Math.random() * 0.55,
        fase: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * 5,
        escala: 0.8 + Math.random() * 0.65,
      });
      colorTmp.setHex(COLORES_CONFETI[i % COLORES_CONFETI.length]);
      confetiMesh.setColorAt(i, colorTmp);
    }
    if (confetiMesh.instanceColor) confetiMesh.instanceColor.needsUpdate = true;
    scene.add(confetiMesh);

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(ajustarTamano);
      resizeObserver.observe(contenedor);
    }
    ajustarTamano();
  }

  function actualizarAnimacion(dt) {
    tiempo += dt;

    // Salto y baile alegre de Josep Il·lusió
    const cicloSalto = tiempo * 4.6;
    const ondaSalto = Math.abs(Math.sin(cicloSalto));
    const salto = ondaSalto * 0.36;
    const balanceo = Math.sin(tiempo * 2.3);
    const impacto = Math.max(0, 1 - ondaSalto * 3.4);

    if (josep) {
      josep.grupo.position.set(balanceo * 0.13, -0.02 + salto, 0);
      // Squash & stretch sutil y divertido al aterrizar y despegar
      const sx = 1.04 + impacto * 0.08 - ondaSalto * 0.028;
      const sy = 1.04 - impacto * 0.095 + ondaSalto * 0.05;
      josep.grupo.scale.set(sx, sy, sx);

      josep.modelo.rotation.y = -Math.PI / 2 + Math.sin(tiempo * 2.3) * 0.36;
      josep.modelo.rotation.z = Math.sin(tiempo * 4.6) * 0.09;

      // Sombrero saltando alegremente en la cabeza
      josep.sombrero.position.y = 0.54 + Math.max(0, Math.sin(cicloSalto - 0.55)) * 0.14;
      josep.sombrero.rotation.z = Math.sin(cicloSalto) * 0.14;

      // Piernas bailando en el aire y bastón saludando arriba
      const patada = Math.sin(cicloSalto * 1.0);
      josep.piernaIzq.rotation.z = patada * 0.68;
      josep.piernaDer.rotation.z = -patada * 0.68;
      josep.baston.rotation.z = -0.32 + Math.sin(cicloSalto) * 0.55;
      josep.baston.rotation.x = Math.cos(cicloSalto * 0.5) * 0.18;
      josep.bigote.rotation.z = Math.sin(tiempo * 8.5) * 0.11;
    }

    // Sombra reacciona a la altura del salto
    if (sombraContacto) {
      const factor = Math.max(0.55, 1 - salto * 0.9);
      sombraContacto.scale.setScalar(factor);
      sombraContacto.material.opacity = 0.58 * factor;
    }

    // 4 discos girando, inclinándose y flotando rítmicamente (2 izquierda / 2 derecha)
    for (const d of discos) {
      const f = tiempo * 2.8 + d.info.fase;
      d.grupo.position.y = d.info.y + Math.sin(f) * 0.08;
      d.grupo.rotation.z += dt * 1.35 * d.info.giro;
      d.grupo.rotation.y = Math.sin(tiempo * 1.6 + d.info.fase) * 0.22;
      d.grupo.rotation.x = Math.cos(tiempo * 1.2 + d.info.fase) * 0.1;
      const pulsoEscala = 1 + Math.sin(cicloSalto + d.info.fase) * 0.025;
      d.grupo.scale.setScalar(pulsoEscala);
    }

    // Confeti subiendo/cayendo suavemente en bucle
    if (confetiMesh) {
      for (let i = 0; i < confetiDatos.length; i++) {
        const c = confetiDatos[i];
        c.y -= c.velY * dt;
        if (c.y < -1.15) {
          c.y = 1.9;
        }
        _dummy.position.set(
          c.x + Math.sin(tiempo * 1.8 + c.fase) * 0.16,
          c.y,
          c.z
        );
        _dummy.rotation.set(
          tiempo * c.rotVel,
          tiempo * c.rotVel * 0.7 + c.fase,
          c.fase
        );
        _dummy.scale.setScalar(c.escala);
        _dummy.updateMatrix();
        confetiMesh.setMatrixAt(i, _dummy.matrix);
      }
      confetiMesh.instanceMatrix.needsUpdate = true;
    }
  }

  function afterDraw(cb) {
    const gl = renderer.getContext();
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    if (!sync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (!activo) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (!activo || !renderer || !scene || !camera) return;
    const ahora = performance.now();
    const dt = Math.min(0.05, Math.max(0.008, (ahora - ultimoMs) / 1000));
    ultimoMs = ahora;

    actualizarAnimacion(dt);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function iniciar() {
    inicializar();
    ajustarTamano();
    if (activo) return;
    activo = true;
    ultimoMs = performance.now();
    tick();
  }

  function detener() {
    activo = false;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    frameId = 0;
  }

  function destruir() {
    detener();
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    for (const tex of texturasDiscos) tex.dispose();
    texturasDiscos = [];
    if (texSombra) texSombra.dispose();
    if (envRT) envRT.dispose();
    if (renderer) {
      renderer.dispose();
      renderer.domElement.remove();
      renderer = null;
    }
    scene = null;
    camera = null;
    josep = null;
    inicializado = false;
  }

  return { iniciar, detener, destruir };
}
