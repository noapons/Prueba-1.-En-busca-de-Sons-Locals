class GestorAudio {
  constructor() {
    this.ctx = null;
    this.activo = true;
    this.bufferRuido = null;
    this.intervaloMusica = null;
    this.pasoMusica = 0;
    this.temaActual = null;
    this.timersAplausos = [];
    this.nodosAplausos = [];
  }

  asegurarContexto() {
    if (!this.activo || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.bufferRuido) {
      this.bufferRuido = this.crearBufferRuido(0.6);
    }
    return this.ctx;
  }

  crearBufferRuido(segundos) {
    const length = Math.floor(this.ctx.sampleRate * segundos);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  establecerActivo(valor) {
    this.activo = Boolean(valor);
    if (!this.activo) {
      this.detenerMusica();
      this.detenerAplausos();
    } else if (this.temaActual) {
      this.iniciarMusicaNivel(this.temaActual);
    }
  }

  tocarTono(frecuencia, duracion, tipo = 'sine', ganancia = 0.08, retraso = 0) {
    const ctx = this.asegurarContexto();
    if (!ctx) return;

    const ahora = ctx.currentTime + retraso;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, ahora);

    gain.gain.setValueAtTime(0.0001, ahora);
    gain.gain.exponentialRampToValueAtTime(ganancia, ahora + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracion);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ahora);
    osc.stop(ahora + duracion + 0.02);
  }

  // Sonido breve de deslizamiento «whoosh» al subir o bajar de línea
  cambioLinea(deltaLinea = -1) {
    const ctx = this.asegurarContexto();
    if (!ctx || !this.bufferRuido) return;

    const ahora = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.bufferRuido;

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.Q.value = 2.6;
    const fInicio = deltaLinea < 0 ? 480 : 1200;
    const fFin = deltaLinea < 0 ? 1450 : 420;
    filtro.frequency.setValueAtTime(fInicio, ahora);
    filtro.frequency.exponentialRampToValueAtTime(fFin, ahora + 0.09);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ahora);
    gain.gain.exponentialRampToValueAtTime(0.075, ahora + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.1);

    src.connect(filtro);
    filtro.connect(gain);
    gain.connect(ctx.destination);
    src.start(ahora);
    src.stop(ahora + 0.11);
  }

  // Cada nota suena con su tono correspondiente dentro de la escala mayor (con timbre de triángulo)
  recogerNota(puntos = 0) {
    const escalaMayor = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const indice = Math.max(0, (puntos - 1) % escalaMayor.length);
    const base = escalaMayor[indice];
    this.tocarTono(base, 0.24, 'triangle', 0.065, 0);
    this.tocarTono(base * 2.0, 0.18, 'sine', 0.03, 0);
  }

  // Acorde brillante de triángulo al recoger un disco
  recogerDisco() {
    this.tocarTono(1318.5, 0.26, 'triangle', 0.07, 0);
    this.tocarTono(1661.2, 0.28, 'sine', 0.06, 0.05);
    this.tocarTono(1975.5, 0.34, 'triangle', 0.07, 0.11);
  }

  recuperarVida() {
    this.tocarTono(587.33, 0.12, 'sine', 0.08, 0);
    this.tocarTono(880.0, 0.24, 'sine', 0.09, 0.09);
  }

  // Descarga eléctrica breve al tocar cable roto
  golpeCable(fuerte = false) {
    const ctx = this.asegurarContexto();
    if (!ctx || !this.bufferRuido) return;

    const dur = fuerte ? 0.55 : 0.22;
    const ahora = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(fuerte ? 180 : 220, ahora);
    osc.frequency.linearRampToValueAtTime(fuerte ? 65 : 110, ahora + dur);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = fuerte ? 42 : 55;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 70;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(fuerte ? 0.12 : 0.075, ahora);
    gain.gain.exponentialRampToValueAtTime(0.0001, ahora + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ahora);
    lfo.start(ahora);
    osc.stop(ahora + dur + 0.02);
    lfo.stop(ahora + dur + 0.02);

    // Chispa ruidosa
    const src = ctx.createBufferSource();
    src.buffer = this.bufferRuido;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(fuerte ? 0.09 : 0.045, ahora);
    ng.gain.exponentialRampToValueAtTime(0.0001, ahora + dur * 0.85);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(ctx.destination);
    src.start(ahora);
    src.stop(ahora + dur);
  }

  // Cristal rompiéndose al chocar con vinilo roto
  golpeVinilo() {
    const ctx = this.asegurarContexto();
    if (!ctx || !this.bufferRuido) return;

    const ahora = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.bufferRuido;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'highpass';
    filtro.frequency.value = 2600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, ahora);
    gain.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.14);
    src.connect(filtro);
    filtro.connect(gain);
    gain.connect(ctx.destination);
    src.start(ahora);
    src.stop(ahora + 0.15);

    // Esquirlas agudas cayendo
    [2450, 1980, 2890, 1620].forEach((freq, i) => {
      this.tocarTono(freq, 0.08, 'sine', 0.04, i * 0.032);
    });
  }

  victoria() {
    const notas = [523.25, 659.25, 783.99, 1046.5];
    notas.forEach((f, idx) => {
      this.tocarTono(f, 0.24, 'triangle', 0.085, idx * 0.1);
    });
  }

  detenerAplausos() {
    for (const t of this.timersAplausos) {
      window.clearTimeout(t);
    }
    this.timersAplausos = [];
    for (const nodo of this.nodosAplausos) {
      try {
        nodo.stop?.();
      } catch {
        // Nodo ya detenido
      }
      try {
        nodo.disconnect?.();
      } catch {
        // Ignorar
      }
    }
    this.nodosAplausos = [];
  }

  // Música de victoria combinada con ovación de aplausos de final de concierto (equilibrada sin saturación)
  aplausos() {
    this.detenerAplausos();
    const ctx = this.asegurarContexto();
    if (!ctx) return;

    const ahora = ctx.currentTime;
    const duracionTotal = 5.6;

    // Bus maestro con compresor suave para equilibrar música + aplausos sin saturación
    const compresor = ctx.createDynamicsCompressor();
    compresor.threshold.setValueAtTime(-14, ahora);
    compresor.knee.setValueAtTime(18, ahora);
    compresor.ratio.setValueAtTime(6, ahora);
    compresor.attack.setValueAtTime(0.005, ahora);
    compresor.release.setValueAtTime(0.22, ahora);

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.84, ahora);
    bus.gain.setValueAtTime(0.84, ahora + duracionTotal - 0.55);
    bus.gain.exponentialRampToValueAtTime(0.0001, ahora + duracionTotal + 0.12);

    bus.connect(compresor);
    compresor.connect(ctx.destination);
    this.nodosAplausos.push(bus, compresor);

    const tocarEnBus = (freq, inicio, dur, tipo, ganancia) => {
      const t0 = ahora + inicio;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tipo;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(ganancia, t0 + 0.018);
      gain.gain.setValueAtTime(ganancia * 0.85, t0 + Math.max(0.025, dur * 0.45));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
      this.nodosAplausos.push(osc, gain);
    };

    // 1. Acordes cálidos de fondo (Do -> Fa -> Sol -> Do final)
    const acordes = [
      { inicio: 0.0, dur: 1.15, notas: [261.63, 329.63, 392.0], gan: 0.032 },
      { inicio: 1.08, dur: 1.02, notas: [349.23, 440.0, 523.25], gan: 0.032 },
      { inicio: 1.98, dur: 1.02, notas: [392.0, 493.88, 587.33], gan: 0.034 },
      { inicio: 2.88, dur: 2.45, notas: [261.63, 329.63, 392.0, 523.25], gan: 0.036 },
    ];
    for (const ac of acordes) {
      for (const freq of ac.notas) {
        tocarEnBus(freq, ac.inicio, ac.dur, 'sine', ac.gan);
      }
    }

    // 2. Melodía y fanfarria alegre de victoria
    const melodia = [
      { freq: 523.25, inicio: 0.0, dur: 0.2 },
      { freq: 659.25, inicio: 0.14, dur: 0.2 },
      { freq: 783.99, inicio: 0.28, dur: 0.22 },
      { freq: 1046.5, inicio: 0.44, dur: 0.42 },
      { freq: 987.77, inicio: 0.9, dur: 0.18 },
      { freq: 880.0, inicio: 1.08, dur: 0.24 },
      { freq: 783.99, inicio: 1.32, dur: 0.28 },
      { freq: 880.0, inicio: 1.62, dur: 0.2 },
      { freq: 987.77, inicio: 1.82, dur: 0.2 },
      { freq: 1046.5, inicio: 2.02, dur: 0.34 },
      { freq: 1318.5, inicio: 2.38, dur: 0.32 },
      { freq: 1174.66, inicio: 2.66, dur: 0.24 },
      { freq: 1046.5, inicio: 2.9, dur: 2.1 },
    ];
    for (const n of melodia) {
      tocarEnBus(n.freq, n.inicio, n.dur, 'triangle', 0.072);
      tocarEnBus(n.freq * 2.0, n.inicio, n.dur * 0.72, 'sine', 0.018);
    }

    // 3. Cama ambiental cálida de público aplaudiendo
    const ruidoLargo = this.crearBufferRuido(2.4);
    const bed = ctx.createBufferSource();
    bed.buffer = ruidoLargo;
    bed.loop = true;

    const bedFiltro = ctx.createBiquadFilter();
    bedFiltro.type = 'bandpass';
    bedFiltro.frequency.setValueAtTime(1200, ahora);
    bedFiltro.Q.value = 0.78;

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.0001, ahora);
    bedGain.gain.linearRampToValueAtTime(0.068, ahora + 0.42);
    bedGain.gain.setValueAtTime(0.066, ahora + 3.4);
    bedGain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracionTotal);

    bed.connect(bedFiltro);
    bedFiltro.connect(bedGain);
    bedGain.connect(bus);
    bed.start(ahora);
    bed.stop(ahora + duracionTotal + 0.08);
    this.nodosAplausos.push(bed, bedFiltro, bedGain);

    // 4. Ráfagas escalonadas de palmas individuales con envolvente natural de ovación
    const totalPalmas = 64;
    for (let i = 0; i < totalPalmas; i++) {
      const progreso = i / totalPalmas;
      const retraso = 0.16 + progreso * 4.55 + (Math.random() - 0.5) * 0.14;
      const retrasoSeguro = Math.max(0.08, retraso);
      const t0 = ahora + retrasoSeguro;
      const envolv = Math.sin(Math.min(1, retrasoSeguro / duracionTotal) * Math.PI);
      const amp = (0.022 + Math.random() * 0.036) * (0.45 + envolv * 0.8);

      const palm = ctx.createBufferSource();
      palm.buffer = this.bufferRuido || ruidoLargo;
      const offset = Math.random() * 0.35;

      const filtro = ctx.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.frequency.value = 950 + Math.random() * 1700;
      filtro.Q.value = 1.6 + Math.random() * 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(amp, t0 + 0.007);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055 + Math.random() * 0.045);

      palm.connect(filtro);
      filtro.connect(gain);
      gain.connect(bus);
      palm.start(t0, offset, 0.12);
      this.nodosAplausos.push(palm, filtro, gain);
    }

    const timerLimpieza = window.setTimeout(() => {
      this.nodosAplausos = [];
      this.timersAplausos = [];
    }, (duracionTotal + 0.35) * 1000);
    this.timersAplausos.push(timerLimpieza);
  }

  // Toque breve (< 0.5 s) y cálido inspirado en entrada de radio de estudio
  toqueRadio() {
    const ctx = this.asegurarContexto();
    if (!ctx) return;

    const ahora = ctx.currentTime;

    // Suave brisa de micrófono/radio filtrada
    if (this.bufferRuido) {
      const src = ctx.createBufferSource();
      src.buffer = this.bufferRuido;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, ahora);
      bp.Q.value = 1.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, ahora);
      ng.gain.linearRampToValueAtTime(0.022, ahora + 0.012);
      ng.gain.exponentialRampToValueAtTime(0.0001, ahora + 0.055);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      src.start(ahora);
      src.stop(ahora + 0.06);
    }

    // Dos notas suaves y luminosas estilo sintonía de estudio (duración total ~0.36 s)
    const tonos = [
      { freq: 698.46, inicio: 0.025, dur: 0.14, gan: 0.055 },
      { freq: 1046.5, inicio: 0.135, dur: 0.22, gan: 0.065 },
    ];
    for (const t of tonos) {
      const t0 = ahora + t.inicio;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(t.freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(t.gan, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + t.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + t.dur + 0.02);
    }
  }

  // Trompeta triste clásica de fallo («wah-wah-wah-waaaah»)
  derrota() {
    const ctx = this.asegurarContexto();
    if (!ctx) return;

    const ahora = ctx.currentTime;
    const pasos = [
      { inicio: 0.0, dur: 0.28, freq: 293.66, freqFin: 282.0, vibrato: false },
      { inicio: 0.32, dur: 0.28, freq: 277.18, freqFin: 266.0, vibrato: false },
      { inicio: 0.64, dur: 0.28, freq: 261.63, freqFin: 251.0, vibrato: false },
      { inicio: 0.96, dur: 0.92, freq: 246.94, freqFin: 218.0, vibrato: true },
    ];

    for (const paso of pasos) {
      const t0 = ahora + paso.inicio;
      const tFin = t0 + paso.dur;

      const oscSaw = ctx.createOscillator();
      const oscTri = ctx.createOscillator();
      oscSaw.type = 'sawtooth';
      oscTri.type = 'triangle';

      oscSaw.frequency.setValueAtTime(paso.freq, t0);
      oscTri.frequency.setValueAtTime(paso.freq * 0.5, t0);

      if (paso.vibrato) {
        oscSaw.frequency.setValueAtTime(paso.freq, t0 + 0.14);
        oscSaw.frequency.exponentialRampToValueAtTime(paso.freqFin, tFin);
        oscTri.frequency.setValueAtTime(paso.freq * 0.5, t0 + 0.14);
        oscTri.frequency.exponentialRampToValueAtTime(paso.freqFin * 0.5, tFin);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = 5.8;
        lfoGain.gain.setValueAtTime(0, t0);
        lfoGain.gain.linearRampToValueAtTime(6.5, t0 + 0.24);
        lfo.connect(lfoGain);
        lfoGain.connect(oscSaw.frequency);
        lfo.start(t0);
        lfo.stop(tFin + 0.04);
      } else {
        oscSaw.frequency.exponentialRampToValueAtTime(paso.freqFin, tFin);
        oscTri.frequency.exponentialRampToValueAtTime(paso.freqFin * 0.5, tFin);
      }

      // Filtro lowpass tipo sordina de trompeta para articular el «wah»
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.Q.value = 3.2;
      filtro.frequency.setValueAtTime(520, t0);
      filtro.frequency.exponentialRampToValueAtTime(1480, t0 + 0.09);
      filtro.frequency.exponentialRampToValueAtTime(560, tFin);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.095, t0 + 0.035);
      gain.gain.setValueAtTime(0.085, tFin - 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, tFin);

      oscSaw.connect(filtro);
      oscTri.connect(filtro);
      filtro.connect(gain);
      gain.connect(ctx.destination);

      oscSaw.start(t0);
      oscTri.start(t0);
      oscSaw.stop(tFin + 0.04);
      oscTri.stop(tFin + 0.04);
    }
  }

  // Base musical procedural discreta adaptada al estilo de cada fase
  iniciarMusicaNivel(tema) {
    this.temaActual = tema;
    if (this.intervaloMusica) {
      window.clearInterval(this.intervaloMusica);
      this.intervaloMusica = null;
    }
    if (!this.activo || typeof window === 'undefined') return;

    this.pasoMusica = 0;
    const patrones = {
      alicia: {
        tempoMs: 240,
        tipo: 'triangle',
        notas: [196, 0, 233.08, 261.63, 196, 293.66, 261.63, 233.08],
        ganancia: 0.025,
      },
      aura: {
        tempoMs: 248,
        tipo: 'triangle',
        notas: [220.0, 261.63, 329.63, 293.66, 174.61, 220.0, 261.63, 246.94],
        ganancia: 0.026,
      },
      verano: {
        tempoMs: 260,
        tipo: 'sine',
        notas: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0],
        ganancia: 0.028,
      },
      pirata: {
        tempoMs: 210,
        tipo: 'sawtooth',
        notas: [110, 110, 130.81, 110, 146.83, 130.81, 98.0, 110],
        ganancia: 0.018,
      },
    };

    const patron = patrones[tema] || patrones.alicia;
    this.intervaloMusica = window.setInterval(() => {
      if (!this.activo) return;
      const freq = patron.notas[this.pasoMusica % patron.notas.length];
      if (freq > 0) {
        this.tocarTono(freq, patron.tempoMs / 1000 * 0.78, patron.tipo, patron.ganancia);
      }
      this.pasoMusica++;
    }, patron.tempoMs);
  }

  detenerMusica() {
    if (this.intervaloMusica) {
      window.clearInterval(this.intervaloMusica);
      this.intervaloMusica = null;
    }
  }
}

export const audio = new GestorAudio();
