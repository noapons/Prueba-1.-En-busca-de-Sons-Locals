class GestorAudio {
  constructor() {
    this.ctx = null;
    this.activo = true;
    this.bufferRuido = null;
    this.intervaloMusica = null;
    this.pasoMusica = 0;
    this.temaActual = null;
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

  // Toque de triángulo al recoger notas
  recogerNota(puntos = 0) {
    const base = 1568 + (puntos % 3) * 140;
    this.tocarTono(base, 0.24, 'sine', 0.055, 0);
    this.tocarTono(base * 1.52, 0.2, 'triangle', 0.035, 0);
    this.tocarTono(base * 2.18, 0.16, 'sine', 0.025, 0);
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

  derrota() {
    this.golpeCable(true);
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
