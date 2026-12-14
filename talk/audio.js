/* Musical Web Audio synthesizer for the Nerede 30-minute Istanbul presentation.
   One switch: sound on plays the short effects and a soft chord bed, sound off is silence. Off until the speaker
   turns it on, since browsers block audio before the first click anyway. */

class IstanbulAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.analyser = null;
    this.master = null;
    this.ambientOn = false;
    this.ambientTimer = null;
    this.ambientStep = 0;
    this.mood = "morning";
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.34;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.master.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /* Turn every sound on or off. On starts the soft chord bed too. Returns true when sound is on. */
  setSound(on) {
    this.muted = !on;
    if (on) {
      const ctx = this.ensure();
      if (!ctx) {
        this.muted = true;
        return false;
      }
      this.master.gain.setTargetAtTime(0.34, ctx.currentTime, 0.04);
      this.startAmbient();
    } else {
      this.stopAmbient();
      if (this.master && this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    return on;
  }

  toggleSound() {
    return this.setSound(this.muted);
  }

  setMood(mood) {
    this.mood = mood || "morning";
  }

  startAmbient() {
    if (this.ambientOn) return;
    this.ambientOn = true;
    this.playAmbientPulse();
    this.ambientTimer = setInterval(() => this.playAmbientPulse(), 3200);
  }

  stopAmbient() {
    this.ambientOn = false;
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  playAmbientPulse() {
    if (!this.ambientOn || this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + 0.04;
    const progressions = {
      morning: [
        [146.83, 220.0, 293.66, 369.99, 440.0],
        [196.0, 246.94, 293.66, 369.99, 493.88],
      ],
      daylight: [
        [146.83, 220.0, 293.66, 369.99, 587.33],
        [164.81, 246.94, 329.63, 440.0, 493.88],
      ],
      sunset: [
        [164.81, 246.94, 293.66, 369.99, 493.88],
        [130.81, 196.0, 246.94, 329.63, 392.0],
      ],
      twilight: [
        [123.47, 185.0, 220.0, 293.66, 369.99],
        [146.83, 220.0, 261.63, 329.63, 440.0],
      ],
      dawn: [
        [146.83, 220.0, 293.66, 369.99, 587.33],
        [196.0, 293.66, 369.99, 440.0, 587.33],
      ],
    };
    const list = progressions[this.mood] || progressions.morning;
    const chord = list[this.ambientStep % list.length];
    this.ambientStep += 1;
    // Ultra-soft warm Rhodes / harp arpeggio
    chord.forEach((f, idx) => {
      this.note(f, t + idx * 0.22, 2.7, "sine", 0.042, 1100);
    });
  }

  getSpectrum(outArray) {
    if (!this.analyser || this.muted) {
      outArray.fill(0);
      return;
    }
    this.analyser.getByteFrequencyData(outArray);
  }

  note(freq, start, duration, type = "sine", gainVal = 0.22, filterFreq = 2600) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFreq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    osc.start(start);
    osc.stop(start + duration + 0.04);
  }

  noiseBurst(start, duration, bandpassFreq = 900, q = 1.2, gainVal = 0.14) {
    const ctx = this.ensure();
    if (!ctx) return;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(bandpassFreq, start);
    filter.Q.setValueAtTime(q, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainVal, start + Math.min(0.15, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    src.start(start);
    src.stop(start + duration + 0.05);
  }

  playOverture() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    // Gentle Bosphorus water wash
    this.noiseBurst(t, 2.2, 480, 0.7, 0.08);
    // Warm sunrise chord (D major 9)
    const chord = [146.83, 220.0, 293.66, 369.99, 440.0, 659.25];
    chord.forEach((f, idx) => {
      this.note(f, t + idx * 0.08, 1.9, idx < 2 ? "triangle" : "sine", 0.14, 1900);
    });
    // Distant friendly ferry horn
    this.note(130.81, t + 0.55, 1.15, "sawtooth", 0.09, 420);
    this.note(164.81, t + 0.57, 1.12, "sawtooth", 0.07, 460);
  }

  playCosineHarmony(score) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    let freqs;
    let wave = "triangle";
    if (score >= 0.75) {
      // Pure warm C major 9 harmony
      freqs = [261.63, 329.63, 392.0, 493.88, 587.33];
      wave = "sine";
    } else if (score >= 0.67) {
      // Curious open suspended chord
      freqs = [261.63, 349.23, 392.0, 523.25];
      wave = "triangle";
    } else {
      // Distant concepts: tense tritone and minor second clash
      freqs = [261.63, 277.18, 369.99, 554.37];
      wave = "sawtooth";
    }
    freqs.forEach((f, idx) => {
      this.note(f, t + idx * 0.045, 1.25, wave, score < 0.67 ? 0.11 : 0.16, score < 0.67 ? 1200 : 2400);
    });
  }

  playFlip(isSemantic) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    if (isSemantic) {
      [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
        this.note(f, t + i * 0.06, 0.7, "sine", 0.17, 2800);
      });
    } else {
      this.note(220.0, t, 0.25, "sawtooth", 0.1, 700);
      this.note(185.0, t + 0.14, 0.35, "sawtooth", 0.1, 650);
    }
  }

  playPluck(index = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    // Anatolian Hicaz / pentatonic palette
    const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
    const freq = scale[Math.abs(index) % scale.length];
    this.note(freq, ctx.currentTime + 0.01, 0.48, "triangle", 0.15, 2500);
  }

  playIstanbulSound(id) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;

    if (id === "vapur") {
      // Deep Bosphorus ferry horn + waves
      this.noiseBurst(t, 2.0, 380, 0.6, 0.1);
      [116.54, 146.83, 233.08].forEach((f, i) => {
        this.note(f, t + 0.1, 1.45, "sawtooth", i === 2 ? 0.07 : 0.13, 520);
      });
      this.note(116.54, t + 1.65, 0.5, "sawtooth", 0.1, 460);
    } else if (id === "tram") {
      // Bright Istiklal red tram bell: ding-ding, ding-ding!
      const hits = [0, 0.19, 0.52, 0.71];
      hits.forEach((offset) => {
        this.note(1174.66, t + offset, 0.55, "sine", 0.2, 5000);
        this.note(2349.32, t + offset, 0.32, "triangle", 0.1, 6000);
        this.note(3135.96, t + offset, 0.18, "sine", 0.06, 7000);
      });
    } else if (id === "ney") {
      // Warm breathy Hicaz makam phrase (D - Eb - F# - G - A - G - F# - D)
      const phrase = [
        [293.66, 0.0, 0.36],
        [311.13, 0.32, 0.26],
        [369.99, 0.54, 0.38],
        [392.0, 0.88, 0.28],
        [440.0, 1.12, 0.45],
        [392.0, 1.52, 0.22],
        [369.99, 1.72, 0.26],
        [293.66, 1.96, 0.65],
      ];
      this.noiseBurst(t, 2.5, 1600, 3.0, 0.035);
      phrase.forEach(([f, off, dur]) => {
        this.note(f, t + off, dur, "sine", 0.18, 1700);
        this.note(f * 2, t + off, dur * 0.85, "sine", 0.04, 2400);
      });
    } else if (id === "tea") {
      // Crystalline tulip glass + spoon clinks
      const clinks = [0, 0.16, 0.31, 0.52, 0.68, 0.84];
      clinks.forEach((off, i) => {
        const base = i % 2 === 0 ? 2637.02 : 2959.96;
        this.note(base, t + off, 0.22, "sine", 0.15, 7500);
        this.note(base * 1.41, t + off, 0.12, "sine", 0.08, 8000);
      });
    } else if (id === "fasil") {
      // Upbeat 9/8 Istanbul Aksak groove (2 + 2 + 2 + 3)
      const beats = [0, 0.22, 0.44, 0.66, 0.88, 1.1, 1.32, 1.65];
      const melody = [293.66, 369.99, 392.0, 440.0, 392.0, 369.99, 311.13, 293.66];
      beats.forEach((off, i) => {
        // Dum or Tek darbuka hit
        if (i === 0 || i === 3 || i === 6) {
          this.note(98.0, t + off, 0.18, "sine", 0.24, 340);
        } else {
          this.noiseBurst(t + off, 0.09, 2400, 2.2, 0.13);
        }
        // Plucked oud-like note
        this.note(melody[i], t + off, 0.24, "sawtooth", 0.11, 1500);
      });
    } else if (id === "rain") {
      // Evening Bosphorus rain + mellow Rhodes chord
      this.noiseBurst(t, 2.3, 1800, 0.5, 0.09);
      [220.0, 261.63, 329.63, 392.0, 493.88].forEach((f, i) => {
        this.note(f, t + 0.15 + i * 0.07, 1.8, "sine", 0.12, 1500);
      });
    }
  }

  playMatryoshka(dim) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    // Same joyful 5-note Istanbul melody across all dimensions, adding harmonic richness as dim grows
    const melody = [
      [392.0, 0.0],
      [440.0, 0.22],
      [493.88, 0.44],
      [587.33, 0.66],
      [783.99, 0.92],
    ];

    // Layer 1 (always present, even at 128d): Core melody
    melody.forEach(([f, off], idx) => {
      this.note(f, t + off, idx === 4 ? 0.72 : 0.25, "sine", 0.18, 2200);
    });

    // Layer 2 (256d+): Warm harmony thirds and fifths
    if (dim >= 256) {
      [196.0, 246.94, 293.66].forEach((f) => {
        this.note(f, t, 1.55, "triangle", 0.11, 1400);
      });
    }

    // Layer 3 (512d+): Deep warm bass foundation
    if (dim >= 512) {
      this.note(98.0, t, 0.85, "triangle", 0.2, 520);
      this.note(146.83, t + 0.88, 0.75, "triangle", 0.18, 600);
    }

    // Layer 4 (768d): Shimmering upper crystal overtones
    if (dim >= 768) {
      melody.forEach(([f, off], idx) => {
        this.note(f * 2, t + off + 0.03, idx === 4 ? 0.85 : 0.28, "sine", 0.08, 6000);
      });
    }
  }

  playFinale() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.note(f, t + i * 0.075, 1.5, i % 2 === 0 ? "triangle" : "sine", 0.14, 3400);
    });
  }
}

window.IstanbulAudio = new IstanbulAudioEngine();
