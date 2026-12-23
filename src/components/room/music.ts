/* ------------------------------------------------------------------
   Bedtime music, made live with Web Audio: no files to download.
   Each track is a slow loop of soft pad chords, a few sparse
   music-box notes on top, and (sometimes) rain on the window.
------------------------------------------------------------------- */

type Track = { name: string; chords: number[][]; bar: number; rain?: boolean; vinyl?: boolean };

// MIDI notes, voiced low and close so they blur together
export const TRACKS: Track[] = [
  { name: "Moonlit ceiling", bar: 5.2, vinyl: true, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]] },
  { name: "Rain on the window", bar: 5.8, rain: true, chords: [[45, 52, 55, 59], [41, 48, 52, 57], [48, 52, 55, 59], [43, 50, 55, 57]] },
  { name: "Slow Sunday", bar: 4.8, vinyl: true, chords: [[51, 55, 58, 62], [43, 50, 53, 58], [44, 51, 55, 60], [46, 50, 53, 58]] },
];

const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

export class Lullaby {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private wet!: GainNode;
  private timer = 0;
  private noise: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private step = 0;
  track = 0;
  playing = false;

  private setup() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;

    this.out = ctx.createGain();
    this.out.gain.value = 0;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2200;
    this.out.connect(tone).connect(ctx.destination);

    // a long, dark reverb from a decaying noise burst
    const len = ctx.sampleRate * 4;
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
    }
    const verb = ctx.createConvolver();
    verb.buffer = ir;
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.9;
    this.wet.connect(verb).connect(this.out);
    return ctx;
  }

  private voice(freq: number, at: number, dur: number, peak: number, type: OscillatorType, attack: number, dry = 0.35) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.detune.value = (Math.random() - 0.5) * 12;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    const d = ctx.createGain();
    d.gain.value = dry;
    g.connect(d).connect(this.out);
    g.connect(this.wet);
    o.start(at);
    o.stop(at + dur + 0.1);
  }

  private bar() {
    const ctx = this.ctx!;
    const tr = TRACKS[this.track];
    const chord = tr.chords[this.step % tr.chords.length];
    const t0 = ctx.currentTime + 0.05;
    const len = tr.bar;

    // pad: two soft oscillators per note, slow swell
    chord.forEach((m) => {
      this.voice(hz(m), t0, len + 2.2, 0.045, "triangle", 1.8, 0.5);
      this.voice(hz(m + 12), t0, len + 2, 0.018, "sine", 2.2, 0.4);
    });
    // bass
    this.voice(hz(chord[0] - 12), t0, len + 1.5, 0.06, "sine", 0.9, 0.7);

    // music box: a few notes from the chord, up high, spaced out
    const beats = 8;
    const pool = [...chord.map((m) => m + 24), chord[1] + 12, chord[3] + 12];
    for (let b = 0; b < beats; b++) {
      if (Math.random() > (b % 2 ? 0.22 : 0.45)) continue;
      const m = pool[Math.floor(Math.random() * pool.length)];
      this.voice(hz(m), t0 + (b * len) / beats + Math.random() * 0.04, 2.6, 0.035, "sine", 0.01, 0.3);
    }
    this.step++;
    this.timer = window.setTimeout(() => this.bar(), len * 1000);
  }

  private bed(kind: "rain" | "vinyl" | null) {
    const ctx = this.ctx!;
    if (this.noise) {
      const n = this.noise;
      this.noiseGain?.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      setTimeout(() => n.stop(), 1500);
      this.noise = null;
    }
    if (!kind) return;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = kind === "rain" ? Math.random() * 2 - 1 : Math.random() < 0.0006 ? (Math.random() - 0.5) * 1.5 : (Math.random() * 2 - 1) * 0.04;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = kind === "rain" ? "lowpass" : "bandpass";
    f.frequency.value = kind === "rain" ? 1400 : 3000;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(kind === "rain" ? 0.11 : 0.25, ctx.currentTime, 1.2);
    src.connect(f).connect(g).connect(this.out);
    src.start();
    this.noise = src;
    this.noiseGain = g;
  }

  play(track = this.track) {
    const ctx = this.setup();
    void ctx.resume();
    window.clearTimeout(this.timer);
    this.track = (track + TRACKS.length) % TRACKS.length;
    this.step = 0;
    this.playing = true;
    this.out.gain.cancelScheduledValues(ctx.currentTime);
    this.out.gain.setTargetAtTime(0.9, ctx.currentTime, 0.8);
    const tr = TRACKS[this.track];
    this.bed(tr.rain ? "rain" : tr.vinyl ? "vinyl" : null);
    this.bar();
  }

  next() {
    this.play(this.track + 1);
  }

  stop() {
    window.clearTimeout(this.timer);
    this.playing = false;
    if (!this.ctx) return;
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
    this.bed(null);
  }

  dispose() {
    this.stop();
    const c = this.ctx;
    this.ctx = null;
    if (c) setTimeout(() => void c.close(), 2000);
  }
}
