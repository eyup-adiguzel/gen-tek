/* ==========================================================================
   audio.js — Kulak Yormayan Yumuşak 8-Bit Retro Ses Sentezleyici (Web Audio API)
   Harici ses dosyası gerektirmez, her tarayıcıda çevrimdışı çalışır.
   ========================================================================== */

(function () {
    let ctx = null;
    let enabled = true;

    function ensureCtx() {
        if (!enabled) return null;
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                ctx = new AudioCtx();
            }
        }
        if (ctx && ctx.state === "suspended") {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function playTone(freqStart, freqEnd, duration, type = "square", volume = 0.05) {
        const ac = ensureCtx();
        if (!ac) return;

        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const gain = ac.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
        }

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(ac.destination);

        osc.start(now);
        osc.stop(now + duration);
    }

    function playNoise(duration = 0.14, volume = 0.06) {
        const ac = ensureCtx();
        if (!ac) return;

        const bufferSize = Math.floor(ac.sampleRate * duration);
        const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }

        const noise = ac.createBufferSource();
        noise.buffer = buffer;

        const filter = ac.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 950;

        const gain = ac.createGain();
        gain.gain.setValueAtTime(volume, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);

        noise.start();
    }

    window.SFX = {
        setEnabled(val) {
            enabled = !!val;
        },
        isEnabled() {
            return enabled;
        },
        shoot() {
            // Daha net ve tok 8-bit lazer/top atış sesi
            playTone(860, 210, 0.075, "square", 0.048);
            playTone(420, 140, 0.055, "triangle", 0.04);
        },
        special() {
            playTone(320, 880, 0.18, "sawtooth", 0.05);
        },
        hit() {
            playTone(190, 90, 0.05, "square", 0.035);
        },
        explosionSmall() {
            playNoise(0.11, 0.055);
        },
        explosionBig() {
            playNoise(0.28, 0.09);
            playTone(130, 38, 0.25, "sawtooth", 0.05);
        },
        coin() {
            playTone(780, 1180, 0.075, "sine", 0.045);
        },
        powerup() {
            playTone(440, 880, 0.16, "triangle", 0.055);
        },
        levelUp() {
            const ac = ensureCtx();
            if (!ac) return;
            [523, 659, 784, 1046].forEach((n, idx) => {
                setTimeout(() => playTone(n, n, 0.09, "triangle", 0.055), idx * 70);
            });
        },
        buy() {
            playTone(520, 920, 0.11, "triangle", 0.05);
        },
        playerHit() {
            playNoise(0.22, 0.09);
            playTone(220, 65, 0.22, "sawtooth", 0.065);
        }
    };
})();
