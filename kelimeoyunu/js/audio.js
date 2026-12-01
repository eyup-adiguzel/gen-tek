// LexiCube 3D - Procedural Web Audio Synthesizer & Speech Pronunciation Engine

window.SoundFX = (function () {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, type, duration, vol = 0.12, delay = 0, slideTo = null) {
    const audio = getCtx();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    keyPress() {
      playTone(520 + Math.random() * 60, "triangle", 0.065, 0.09, 0, 320);
    },
    backspace() {
      playTone(300, "sine", 0.07, 0.08, 0, 180);
    },
    click() {
      playTone(660, "sine", 0.06, 0.08, 0, 880);
    },
    flip(index = 0) {
      playTone(340 + index * 45, "sine", 0.11, 0.07, 0, 520 + index * 45);
    },
    tileResult(state, delay = 0) {
      if (state === "correct") {
        playTone(659.25, "triangle", 0.18, 0.11, delay, 880);
      } else if (state === "present") {
        playTone(493.88, "sine", 0.15, 0.09, delay, 554.37);
      } else {
        playTone(220, "triangle", 0.11, 0.05, delay, 175);
      }
    },
    balloonPop() {
      playTone(420, "sawtooth", 0.16, 0.1, 0, 95);
      playTone(180, "triangle", 0.22, 0.09, 0.05, 70);
    },
    error() {
      playTone(190, "sawtooth", 0.12, 0.09, 0, 150);
      playTone(160, "sawtooth", 0.16, 0.09, 0.11, 120);
    },
    coin() {
      playTone(987.77, "sine", 0.1, 0.11, 0);
      playTone(1318.51, "sine", 0.24, 0.12, 0.08);
    },
    ability() {
      playTone(440, "sine", 0.15, 0.1, 0, 880);
      playTone(660, "triangle", 0.22, 0.11, 0.08, 1320);
      playTone(1046.5, "sine", 0.3, 0.11, 0.16, 1567.98);
    },
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        playTone(n, "triangle", 0.28, 0.13, i * 0.085);
      });
    },
    lose() {
      const notes = [392.0, 349.23, 311.13, 261.63];
      notes.forEach((n, i) => {
        playTone(n, "sawtooth", 0.26, 0.08, i * 0.14);
      });
    },
    levelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51, 1567.98];
      notes.forEach((n, i) => {
        playTone(n, "triangle", 0.24, 0.13, i * 0.075);
      });
    },
    speak(text, lang = "en") {
      if (!("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang === "tr" ? "tr-TR" : "en-US";
        utter.rate = 0.92;
        utter.pitch = 1.04;
        window.speechSynthesis.speak(utter);
      } catch (e) {
        // Ignore speech synthesis errors on unsupported browsers
      }
    }
  };
})();
