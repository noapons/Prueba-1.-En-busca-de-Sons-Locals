class GestorAudio {
  constructor() {
    this.ctx = null;
    this.activo = true;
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
    return this.ctx;
  }

  establecerActivo(valor) {
    this.activo = Boolean(valor);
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
    gain.gain.exponentialRampToValueAtTime(ganancia, ahora + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracion);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ahora);
    osc.stop(ahora + duracion + 0.02);
  }

  cambioLinea() {
    this.tocarTono(440, 0.06, 'triangle', 0.04);
  }

  recogerNota(puntos) {
    const escala = [523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = escala[puntos % escala.length];
    this.tocarTono(freq, 0.11, 'sine', 0.07);
  }

  recogerDisco() {
    this.tocarTono(523.25, 0.12, 'triangle', 0.08, 0);
    this.tocarTono(659.25, 0.12, 'triangle', 0.08, 0.07);
    this.tocarTono(783.99, 0.18, 'triangle', 0.09, 0.14);
  }

  recuperarVida() {
    this.tocarTono(587.33, 0.1, 'sine', 0.08, 0);
    this.tocarTono(880.0, 0.22, 'sine', 0.09, 0.09);
  }

  golpeCable() {
    this.tocarTono(165, 0.18, 'sawtooth', 0.07, 0);
    this.tocarTono(110, 0.22, 'sawtooth', 0.06, 0.08);
  }

  golpeVinilo() {
    this.tocarTono(240, 0.14, 'square', 0.05, 0);
    this.tocarTono(175, 0.18, 'square', 0.05, 0.08);
  }

  victoria() {
    const notas = [523.25, 659.25, 783.99, 1046.5];
    notas.forEach((f, idx) => {
      this.tocarTono(f, 0.22, 'triangle', 0.09, idx * 0.1);
    });
  }

  derrota() {
    const notas = [329.63, 277.18, 220.0];
    notas.forEach((f, idx) => {
      this.tocarTono(f, 0.24, 'sawtooth', 0.06, idx * 0.12);
    });
  }
}

export const audio = new GestorAudio();
