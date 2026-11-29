// WebAudio sound effects, synthesised inline: no audio files, no network.
// One job: every thud, whoosh, block tick and KO boom the game plays.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, type, vol, slideTo) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  noise(dur, vol, lowpass) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
  }
  hit(heavy) {
    this.noise(heavy ? 0.18 : 0.1, heavy ? 0.5 : 0.35, heavy ? 900 : 1600);
    this.tone(heavy ? 90 : 140, 0.12, 'square', 0.18, 50);
  }
  block() { this.tone(320, 0.07, 'triangle', 0.2, 220); this.noise(0.05, 0.15, 3000); }
  whiff() { this.noise(0.09, 0.12, 1200); }
  jump() { this.tone(220, 0.12, 'sine', 0.12, 420); }
  special() { this.tone(180, 0.35, 'sawtooth', 0.2, 900); this.noise(0.3, 0.2, 2400); }
  ko() { this.noise(0.7, 0.6, 500); this.tone(60, 0.6, 'sine', 0.5, 28); }
  round() { this.tone(440, 0.12, 'square', 0.15); this.tone(660, 0.2, 'square', 0.15); }
}
