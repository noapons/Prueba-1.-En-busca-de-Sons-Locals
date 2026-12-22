import { CONFIG, NIVELES, obtenerNivelConfig } from './config.js';
import { FASES } from './estado.js';
import { crearCelebracion3D } from './celebracion3d.js';
import { audio } from './audio.js';

export function crearHud(callbacks) {
  const aplicacion = document.getElementById('aplicacion');
  const hudNivelTitulo = document.getElementById('hud-nivel-titulo');
  const vidasIconos = document.getElementById('vidas-iconos');
  const vidasTexto = document.getElementById('vidas-texto');
  const discosTexto = document.getElementById('discos-texto');
  const puntosTexto = document.getElementById('puntos-texto');
  const proximaVidaTexto = document.getElementById('proxima-vida-texto');
  const barraCancionTexto = document.getElementById('barra-cancion-texto');
  const progresoTexto = document.getElementById('progreso-texto');
  const capaAvisos = document.getElementById('capa-avisos');

  const guiaEnJuego = document.getElementById('guia-en-juego');
  const guiaTextoEnJuego = document.getElementById('guia-texto-en-juego');
  const microBocadilloVida = document.getElementById('micro-bocadillo-vida');
  const microBocadilloVidaTexto = document.getElementById('micro-bocadillo-vida-texto');

  const btnSonido = document.getElementById('btn-sonido');
  const btnEmpezarPortada = document.getElementById('btn-empezar-portada');
  const btnTutorialContinuar = document.getElementById('btn-tutorial-continuar');
  const btnTutorialAtras = document.getElementById('btn-tutorial-atras');
  const btnJugar = document.getElementById('btn-jugar');
  const btnSiguienteFase = document.getElementById('btn-siguiente-fase');
  const btnReiniciarTodo = document.getElementById('btn-reiniciar-todo');
  const btnReintentarDerrota = document.getElementById('btn-reintentar-derrota');

  const tutorialPaso1 = document.getElementById('tutorial-paso-1');
  const tutorialPaso2 = document.getElementById('tutorial-paso-2');
  const tutorialMetaDiscos = document.getElementById('tutorial-meta-discos');
  const tutorialArtistaNombre = document.getElementById('tutorial-artista-nombre');

  const SALUDOS_TUTORIAL = {
    'odisea-funkypunk':
      'Empieza la aventura en Vila-real para conocer a Sanspok y su universo de Odisea Funkypunk. Ayuda a Josep Il·lusió a recoger sus ocho canciones para completar el àlbum.',
    aura:
      '«¡Entramos en el mundo rojo de marc! Recorre sus recuerdos y pensamientos para cazar sus 6 discos.»',
    'historias-de-verano':
      '«¡Subimos el volumen en la playa! ANDY BBY trae sol y caña: ¿listo para atrapar sus 7 discos?»',
    'la-garra-del-diablo':
      '«¡Último asalto, gente! Sube los amplis con Linòpia y caza sus 4 discos a toda máquina.»',
  };

  const pantallas = {
    [FASES.PORTADA]: document.getElementById('pantalla-portada'),
    [FASES.INICIO]: document.getElementById('pantalla-inicio'),
    [FASES.VICTORIA_FASE]: document.getElementById('pantalla-victoria-fase'),
    [FASES.VICTORIA_FINAL]: document.getElementById('pantalla-victoria-final'),
    [FASES.DERROTA]: document.getElementById('pantalla-derrota'),
  };

  const inicioSobretitulo = document.getElementById('inicio-sobretitulo');
  const tituloInicio = document.getElementById('titulo-inicio');
  const inicioBocadillo = document.getElementById('inicio-bocadillo');

  const victoriaFaseSobretitulo = document.getElementById('victoria-fase-sobretitulo');
  const victoriaFaseDiscos = document.getElementById('victoria-fase-discos');
  const victoriaFasePuntos = document.getElementById('victoria-fase-puntos');
  const victoriaFaseVidas = document.getElementById('victoria-fase-vidas');
  const victoriaFaseBocadillo = document.getElementById('victoria-fase-bocadillo');

  const finalPaso1 = document.getElementById('final-paso-1');
  const finalPaso2 = document.getElementById('final-paso-2');
  const finalPaso3 = document.getElementById('final-paso-3');
  const btnFinal1Siguiente = document.getElementById('btn-final-1-siguiente');
  const btnFinal2Atras = document.getElementById('btn-final-2-atras');
  const btnFinal2Siguiente = document.getElementById('btn-final-2-siguiente');
  const btnFinal3Atras = document.getElementById('btn-final-3-atras');
  const finalPuntos = Array.from(document.querySelectorAll('[data-final-ir]'));
  const finalTracklists = document.getElementById('final-tracklists');
  const celebracion3D = crearCelebracion3D(document.getElementById('josep-celebracion-escena'));

  const DISCOS_FINALES = [
    {
      fase: 1,
      artista: 'Sanspok',
      album: 'Odisea Funkypunk',
      spotifyUrl: 'https://open.spotify.com/intl-es/album/3lFpeQxw78cUBV1yIoAgGf',
      estilo: 'funky punk y rock psicodélico y experimental',
      color: '#ec4899',
      canciones: [
        'Jezabel',
        'Betrayed Ants',
        'Flowers In My Cheeks',
        'Poliscibina',
        'Bar Las Vegas',
        "Dona D'Argent",
        'Pobre Cucaracha',
        'Symbiotic Monkeys',
      ],
    },
    {
      fase: 2,
      artista: 'marc',
      album: 'AURA',
      spotifyUrl: 'https://open.spotify.com/intl-es/album/45TK9GuFY2DeBKjgx1MOOG',
      estilo: 'Cantautor / Pop',
      color: '#dc2626',
      canciones: [
        'AURA',
        'LOSQUESABENVOLAR',
        'TOT TORNA (feat. Laia Pizà)',
        'YADE (feat. montori)',
        'EL MEU LLOC',
        'aflicción',
      ],
    },
    {
      fase: 3,
      artista: 'ANDY BBY',
      album: 'HISTORIAS DE VERANO',
      spotifyUrl: 'https://open.spotify.com/intl-es/album/3N9BjG3DL5szac0mxW32py',
      estilo: 'Urbano / Pop fresco',
      color: '#f59e0b',
      canciones: [
        "PA' COMERTE",
        "PA' MÍ",
        'OXITOCINA',
        'TOUR X FAVELAS (BOTA)',
        '4 COPAS',
        'FAVOS SONGS',
        'ENDLESS SUMMER',
      ],
    },
    {
      fase: 4,
      artista: 'Linòpia',
      album: 'La Garra del Diablo',
      spotifyUrl: 'https://open.spotify.com/intl-es/album/50ktdqlygPSm3ZVLxBBb2W',
      estilo: 'Heavy Metal y Metal Sinfónico',
      color: '#c084fc',
      canciones: [
        'La Garra del Diablo',
        'Te Tenderé Mi Mano',
        'Poena Mortis',
        'Madre Anoche en Las Trincheras',
      ],
    },
  ];

  const derrotaDiscos = document.getElementById('derrota-discos');
  const derrotaPuntos = document.getElementById('derrota-puntos');

  const corazones = [];
  for (let i = 0; i < CONFIG.jugador.vidasMaximas; i++) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'corazon-icono');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
    );
    path.setAttribute('fill', '#e11d48');
    svg.appendChild(path);
    vidasIconos.appendChild(svg);
    corazones.push(svg);
  }

  let timerGuia = null;
  let timerAvisoVida = null;
  let timerOcultarVida = null;
  let tutorialPaso = 1;
  let finalPaso = 1;
  let faseActual = FASES.PORTADA;
  let tracklistsRenderizados = false;

  function mostrarPasoTutorial(paso) {
    tutorialPaso = paso;
    if (tutorialPaso1) tutorialPaso1.hidden = paso !== 1;
    if (tutorialPaso2) tutorialPaso2.hidden = paso !== 2;
  }

  function crearIconoViniloDisco(colorEtiqueta) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 36 36');
    svg.setAttribute('class', 'disco-acordeon-svg');
    svg.setAttribute('aria-hidden', 'true');

    const disco = document.createElementNS(ns, 'circle');
    disco.setAttribute('cx', '18');
    disco.setAttribute('cy', '18');
    disco.setAttribute('r', '16');
    disco.setAttribute('fill', '#111827');
    disco.setAttribute('stroke', '#0d8bd9');
    disco.setAttribute('stroke-width', '2');

    const surco = document.createElementNS(ns, 'circle');
    surco.setAttribute('cx', '18');
    surco.setAttribute('cy', '18');
    surco.setAttribute('r', '11.5');
    surco.setAttribute('fill', 'none');
    surco.setAttribute('stroke', 'rgba(255,255,255,0.22)');
    surco.setAttribute('stroke-width', '1.2');

    const etiqueta = document.createElementNS(ns, 'circle');
    etiqueta.setAttribute('cx', '18');
    etiqueta.setAttribute('cy', '18');
    etiqueta.setAttribute('r', '6.6');
    etiqueta.setAttribute('fill', colorEtiqueta);
    etiqueta.setAttribute('stroke', '#ffffff');
    etiqueta.setAttribute('stroke-width', '1.2');

    const centro = document.createElementNS(ns, 'circle');
    centro.setAttribute('cx', '18');
    centro.setAttribute('cy', '18');
    centro.setAttribute('r', '2');
    centro.setAttribute('fill', '#111827');

    svg.append(disco, surco, etiqueta, centro);
    return svg;
  }

  function renderizarTracklistsFinales() {
    if (!finalTracklists || tracklistsRenderizados) return;
    finalTracklists.replaceChildren();

    DISCOS_FINALES.forEach((disco, idx) => {
      const details = document.createElement('details');
      details.className = 'disco-acordeon';
      details.style.setProperty('--disco-color', disco.color);
      if (idx === 0) {
        details.open = true;
      }

      const summary = document.createElement('summary');
      summary.className = 'disco-acordeon-cabecera';

      const icono = crearIconoViniloDisco(disco.color);

      const textos = document.createElement('span');
      textos.className = 'disco-acordeon-titulos';
      const lineaPrincipal = document.createElement('strong');
      lineaPrincipal.textContent = `Fase ${disco.fase} · ${disco.artista}`;
      const lineaEstilo = document.createElement('span');
      lineaEstilo.className = 'disco-acordeon-estilo';
      lineaEstilo.textContent = disco.estilo;
      textos.append(lineaPrincipal, lineaEstilo);

      const cuenta = document.createElement('span');
      cuenta.className = 'disco-acordeon-cuenta';
      cuenta.textContent =
        disco.canciones.length > 0 ? `${disco.canciones.length} canciones` : 'Pendiente';

      const flecha = document.createElement('span');
      flecha.className = 'disco-acordeon-flecha';
      flecha.setAttribute('aria-hidden', 'true');
      flecha.textContent = '▾';

      summary.append(icono, textos, cuenta, flecha);

      const cuerpo = document.createElement('div');
      cuerpo.className = 'disco-acordeon-cuerpo';

      if (disco.canciones.length > 0) {
        const lista = document.createElement('ol');
        lista.className = 'disco-canciones-lista';
        for (const cancion of disco.canciones) {
          const item = document.createElement('li');
          item.textContent = cancion;
          lista.appendChild(item);
        }
        cuerpo.appendChild(lista);
      } else {
        const nota = document.createElement('p');
        nota.className = 'disco-canciones-pendiente';
        nota.textContent =
          disco.pendienteNota || 'Listado completo de canciones pendiente de añadir.';
        cuerpo.appendChild(nota);
      }

      if (disco.spotifyUrl) {
        const filaSpotify = document.createElement('div');
        filaSpotify.className = 'disco-spotify-fila';

        const enlace = document.createElement('a');
        enlace.href = disco.spotifyUrl;
        enlace.target = '_blank';
        enlace.rel = 'noopener noreferrer';
        enlace.className = 'disco-spotify-link';
        enlace.setAttribute(
          'aria-label',
          `Escuchar ${disco.album} de ${disco.artista} en Spotify (pestaña nueva)`
        );
        enlace.title = `Escuchar ${disco.album} de ${disco.artista} en Spotify`;

        const iconoSpotify = crearIconoSpotifySvg('disco-spotify-icono');

        const texto = document.createElement('span');
        texto.className = 'disco-spotify-texto';
        const prefijo = document.createTextNode('Escuchar ');
        const albumNombre = document.createElement('strong');
        albumNombre.textContent = `«${disco.album}»`;
        const sufijo = document.createTextNode(' en Spotify');
        texto.append(prefijo, albumNombre, sufijo);

        const flechaExt = document.createElement('span');
        flechaExt.className = 'disco-spotify-flecha';
        flechaExt.setAttribute('aria-hidden', 'true');
        flechaExt.textContent = '↗';

        enlace.append(iconoSpotify, texto, flechaExt);
        filaSpotify.appendChild(enlace);
        cuerpo.appendChild(filaSpotify);
      }

      details.append(summary, cuerpo);
      finalTracklists.appendChild(details);
    });

    tracklistsRenderizados = true;
  }

  function crearIconoSpotifySvg(clase = 'final-spotify-svg') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', clase);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    const circulo = document.createElementNS(ns, 'circle');
    circulo.setAttribute('cx', '12');
    circulo.setAttribute('cy', '12');
    circulo.setAttribute('r', '10');
    circulo.setAttribute('fill', '#1db954');
    circulo.setAttribute('stroke', '#0d8bd9');
    circulo.setAttribute('stroke-width', '1.5');
    svg.appendChild(circulo);

    const ondas = [
      { d: 'M7.3 9.7c3.1-0.9 6.6-0.7 9.4 0.8', w: '1.9' },
      { d: 'M8.1 12.6c2.6-0.7 5.5-0.5 7.9 0.7', w: '1.7' },
      { d: 'M8.9 15.3c2.1-0.5 4.3-0.3 6.2 0.6', w: '1.5' },
    ];
    for (const o of ondas) {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', o.d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', '#000000');
      path.setAttribute('stroke-width', o.w);
      path.setAttribute('stroke-linecap', 'round');
      svg.appendChild(path);
    }
    return svg;
  }

  function mostrarPasoFinal(paso) {
    finalPaso = Math.max(1, Math.min(3, paso));
    if (finalPaso1) finalPaso1.hidden = finalPaso !== 1;
    if (finalPaso2) finalPaso2.hidden = finalPaso !== 2;
    if (finalPaso3) finalPaso3.hidden = finalPaso !== 3;

    for (const punto of finalPuntos) {
      const destino = Number(punto.getAttribute('data-final-ir'));
      const activo = destino === finalPaso;
      punto.classList.toggle('activo', activo);
      punto.setAttribute('aria-selected', String(activo));
    }

    if (finalPaso === 2) {
      renderizarTracklistsFinales();
      celebracion3D.iniciar();
    } else {
      celebracion3D.detener();
    }
  }

  btnTutorialContinuar?.addEventListener('click', () => {
    mostrarPasoTutorial(2);
  });
  btnTutorialAtras?.addEventListener('click', () => {
    mostrarPasoTutorial(1);
  });
  btnFinal1Siguiente?.addEventListener('click', () => {
    mostrarPasoFinal(2);
  });
  btnFinal2Atras?.addEventListener('click', () => {
    mostrarPasoFinal(1);
  });
  btnFinal2Siguiente?.addEventListener('click', () => {
    mostrarPasoFinal(3);
  });
  btnFinal3Atras?.addEventListener('click', () => {
    mostrarPasoFinal(2);
  });
  for (const punto of finalPuntos) {
    punto.addEventListener('click', () => {
      const destino = Number(punto.getAttribute('data-final-ir'));
      if (destino >= 1 && destino <= 3) {
        mostrarPasoFinal(destino);
      }
    });
  }

  window.addEventListener('keydown', (evento) => {
    if (faseActual !== FASES.VICTORIA_FINAL) return;
    if (pantallas[FASES.VICTORIA_FINAL]?.hidden) return;

    const activo = document.activeElement;
    const enInteractivo =
      activo &&
      (activo.tagName === 'BUTTON' ||
        activo.tagName === 'SUMMARY' ||
        activo.tagName === 'A' ||
        activo.tagName === 'INPUT');

    if (evento.key === 'ArrowRight') {
      if (finalPaso < 3) {
        evento.preventDefault();
        mostrarPasoFinal(finalPaso + 1);
      }
    } else if (evento.key === 'ArrowLeft') {
      if (finalPaso > 1) {
        evento.preventDefault();
        mostrarPasoFinal(finalPaso - 1);
      }
    } else if ((evento.key === 'Enter' || evento.key === ' ') && !enInteractivo) {
      if (finalPaso < 3) {
        evento.preventDefault();
        mostrarPasoFinal(finalPaso + 1);
      }
    }
  });

  btnEmpezarPortada?.addEventListener('click', () => {
    if (callbacks.onEmpezarPortada) callbacks.onEmpezarPortada();
  });
  btnJugar.addEventListener('click', callbacks.onIniciar);
  btnSiguienteFase.addEventListener('click', callbacks.onSiguienteFase);
  btnReiniciarTodo.addEventListener('click', () => {
    audio.detenerAplausos();
    celebracion3D.detener();
    mostrarPasoFinal(1);
    callbacks.onReiniciarAventura();
  });
  btnReintentarDerrota.addEventListener('click', callbacks.onReintentarFase);
  btnSonido.addEventListener('click', callbacks.onAlternarSonido);

  function mostrarGuiaEnJuego(texto) {
    if (!guiaEnJuego || !guiaTextoEnJuego) return;
    if (timerGuia) {
      window.clearTimeout(timerGuia);
    }
    guiaTextoEnJuego.textContent = texto;
    guiaEnJuego.hidden = false;
    timerGuia = window.setTimeout(() => {
      guiaEnJuego.hidden = true;
    }, 5200);
  }

  function ocultarGuiaEnJuego() {
    if (timerGuia) {
      window.clearTimeout(timerGuia);
      timerGuia = null;
    }
    if (guiaEnJuego) {
      guiaEnJuego.hidden = true;
    }
  }

  function mostrarAvisoVida(texto) {
    if (!microBocadilloVida || !microBocadilloVidaTexto) return;
    if (timerAvisoVida) window.clearTimeout(timerAvisoVida);
    if (timerOcultarVida) window.clearTimeout(timerOcultarVida);

    microBocadilloVidaTexto.textContent = texto;
    microBocadilloVida.classList.remove('saliendo');
    microBocadilloVida.hidden = false;

    // Permanece visible ~3,3 s y sale con animación suave (total ~3,7 s)
    timerAvisoVida = window.setTimeout(() => {
      microBocadilloVida.classList.add('saliendo');
      timerOcultarVida = window.setTimeout(() => {
        microBocadilloVida.hidden = true;
        microBocadilloVida.classList.remove('saliendo');
      }, 380);
    }, 3300);
  }

  function ocultarAvisoVida() {
    if (timerAvisoVida) {
      window.clearTimeout(timerAvisoVida);
      timerAvisoVida = null;
    }
    if (timerOcultarVida) {
      window.clearTimeout(timerOcultarVida);
      timerOcultarVida = null;
    }
    if (microBocadilloVida) {
      microBocadilloVida.hidden = true;
      microBocadilloVida.classList.remove('saliendo');
    }
  }

  function mostrarAviso(texto, color, xPx, yPx) {
    if (!capaAvisos) return;
    const el = document.createElement('span');
    el.className = 'aviso-flotante';
    el.textContent = texto;
    el.style.color = color;
    el.style.left = `${xPx}px`;
    el.style.top = `${yPx}px`;
    capaAvisos.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 850);
  }

  function limpiarAvisos() {
    if (capaAvisos) {
      capaAvisos.replaceChildren();
    }
  }

  function aplicarTemaUI(tema) {
    aplicacion.classList.remove('tema-alicia', 'tema-aura', 'tema-verano', 'tema-pirata');
    aplicacion.classList.add(`tema-${tema}`);
  }

  function actualizar(estado) {
    const nivel = obtenerNivelConfig(estado.indiceNivel);
    aplicarTemaUI(nivel.tema);

    hudNivelTitulo.textContent = `Fase ${nivel.numero}/${NIVELES.length}: ${nivel.titulo} — ${nivel.artista}`;
    barraCancionTexto.textContent = `Banda sonora: ${nivel.cancion} (${nivel.artista}) · Controles: ↑ / ↓ o deslizar`;

    for (let i = 0; i < corazones.length; i++) {
      corazones[i].classList.toggle('perdida', i >= estado.vidas);
    }

    vidasTexto.textContent = `${estado.vidas}/${CONFIG.jugador.vidasMaximas}`;
    discosTexto.textContent = `${estado.discos}/${nivel.totalDiscos}`;
    puntosTexto.textContent = String(estado.puntos);

    const restoVida = estado.puntos % CONFIG.reglas.puntosParaRecuperarVida;
    proximaVidaTexto.textContent =
      estado.vidas >= CONFIG.jugador.vidasMaximas
        ? '(vida al máx.)'
        : `(${restoVida}/${CONFIG.reglas.puntosParaRecuperarVida} vida)`;

    progresoTexto.textContent = `Objetivo: ${estado.discos}/${nivel.totalDiscos} discos`;

    btnSonido.textContent = estado.sonidoActivo ? 'Sonido: Sí' : 'Sonido: No';
    btnSonido.setAttribute('aria-pressed', String(!estado.sonidoActivo));

    for (const [fase, elemento] of Object.entries(pantallas)) {
      elemento.hidden = estado.fase !== fase;
    }

    if (estado.fase === FASES.INICIO) {
      inicioSobretitulo.textContent = `Fase ${nivel.numero} de ${NIVELES.length} · ${nivel.procedencia} · ${nivel.artista}`;
      tituloInicio.textContent = nivel.titulo;
      inicioBocadillo.textContent = SALUDOS_TUTORIAL[nivel.id] || nivel.presentacion;
      if (tutorialMetaDiscos) {
        tutorialMetaDiscos.textContent = `${nivel.totalDiscos}/${nivel.totalDiscos}`;
      }
      if (tutorialArtistaNombre) {
        tutorialArtistaNombre.textContent = nivel.artista;
      }
      btnJugar.textContent = `Empezar Fase ${nivel.numero}`;
      mostrarPasoTutorial(tutorialPaso);
    } else {
      tutorialPaso = 1;
    }

    if (estado.fase === FASES.VICTORIA_FASE) {
      const siguiente = obtenerNivelConfig(estado.indiceNivel + 1);
      victoriaFaseSobretitulo.textContent = `Fase ${nivel.numero} completada · ${nivel.artista}`;
      victoriaFaseDiscos.textContent = `${estado.discos}/${nivel.totalDiscos}`;
      victoriaFasePuntos.textContent = String(estado.puntos);
      victoriaFaseVidas.textContent = `${estado.vidas}/${CONFIG.jugador.vidasMaximas}`;
      victoriaFaseBocadillo.textContent = siguiente.presentacion;
      btnSiguienteFase.textContent = `Continuar a Fase ${siguiente.numero}: ${siguiente.titulo}`;
      finalPaso = 1;
      celebracion3D.detener();
      if (faseActual === FASES.VICTORIA_FINAL) audio.detenerAplausos();
    } else if (estado.fase === FASES.VICTORIA_FINAL) {
      if (faseActual !== FASES.VICTORIA_FINAL) {
        mostrarPasoFinal(1);
      } else {
        mostrarPasoFinal(finalPaso);
      }
    } else if (estado.fase === FASES.DERROTA) {
      derrotaDiscos.textContent = `${estado.discos}/${nivel.totalDiscos}`;
      derrotaPuntos.textContent = String(estado.puntos);
      finalPaso = 1;
      celebracion3D.detener();
      if (faseActual === FASES.VICTORIA_FINAL) audio.detenerAplausos();
    } else {
      finalPaso = 1;
      celebracion3D.detener();
      if (faseActual === FASES.VICTORIA_FINAL) audio.detenerAplausos();
    }
    faseActual = estado.fase;
  }

  return {
    actualizar,
    mostrarAviso,
    limpiarAvisos,
    mostrarGuiaEnJuego,
    ocultarGuiaEnJuego,
    mostrarAvisoVida,
    ocultarAvisoVida,
  };
}
