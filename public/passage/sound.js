// Two sparse instrumental scores, synthesized locally. Audio starts only from a user gesture.
const PassageSound = (() => {
    const scores = {
        tide: {
            beat: 1.08,
            chords: [
                [38, 50, 57, 61, 64, 69],
                [33, 52, 56, 59, 61, 68],
                [35, 50, 57, 61, 66, 69],
                [31, 50, 54, 59, 62, 69],
            ],
            melody: [4, 3, null, 2, 5, null, 4, null, 3, null, 2, 4, null, 5, 3, null],
        },
        pines: {
            beat: 0.77,
            chords: [
                [41, 53, 57, 60, 64, 67],
                [36, 52, 55, 59, 62, 67],
                [43, 50, 55, 59, 62, 69],
                [38, 53, 57, 60, 65, 69],
            ],
            melody: [2, 4, 3, 5, null, 4, 2, null, 3, 5, 4, 2, 3, null, 1, 4],
        },
    };
    function connect() {
        const get = (id) => document.getElementById(id);
        const buttons = [...document.querySelectorAll('[data-score]')];
        const waves = get('waves'),
            volume = get('volume'),
            error = get('audioError');
        let ctx,
            output,
            tone,
            shore,
            foam,
            band,
            delay,
            input,
            dusk = 0;
        let track = 'off',
            surf = false,
            next = 0,
            index = 0,
            timer,
            closeTimer;
        function makeGain(to, value = 0) {
            const node = ctx.createGain();
            node.gain.value = value;
            node.connect(to);
            return node;
        }
        function init() {
            const Audio = window.AudioContext || window.webkitAudioContext;
            ctx = new Audio();
            output = makeGain(ctx.destination, Number(volume.value) / 100);
            tone = ctx.createBiquadFilter();
            tone.type = 'lowpass';
            tone.Q.value = 0.15;
            tone.connect(output);
            delay = ctx.createDelay(1);
            delay.delayTime.value = 0.43;
            const feedback = makeGain(delay, 0.25);
            delay.connect(feedback);
            delay.connect(makeGain(tone, 0.24));
            shore = makeGain(output);
            const wash = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 8), ctx.sampleRate);
            for (let channel = 0; channel < 2; channel++) {
                const data = wash.getChannelData(channel);
                let previous = 0;
                for (let i = 0; i < data.length; i++) {
                    const white = Math.random() * 2 - 1;
                    previous = 0.968 * previous + 0.032 * white;
                    const t = (i / data.length) * 2 * Math.PI;
                    const swell = 0.56 - 0.34 * Math.cos(t) + 0.1 * Math.sin(2 * t + 0.54 * channel);
                    data[i] = swell * (previous + 0.08 * white);
                }
            }
            foam = ctx.createBufferSource();
            foam.buffer = wash;
            foam.loop = true;
            band = ctx.createBiquadFilter();
            band.type = 'lowpass';
            band.Q.value = 0.12;
            foam.connect(band);
            const highpass = ctx.createBiquadFilter();
            highpass.type = 'highpass';
            highpass.frequency.value = 125;
            band.connect(highpass);
            highpass.connect(shore);
            foam.start();
            tint(dusk, true);
        }
        function tint(value, force = false) {
            if (!force && Math.abs(value - dusk) < 0.005) return;
            dusk = value;
            if (!ctx) return;
            const now = ctx.currentTime;
            tone.frequency.setTargetAtTime(2700 - 1800 * dusk, now, 0.36);
            band.frequency.setTargetAtTime(3200 - 2100 * dusk, now, 0.55);
        }
        function note(midi, time, life, amplitude, attack) {
            const key = 440 * 2 ** ((midi - 69) / 12);
            const env = makeGain(input);
            env.gain.setValueAtTime(0, time);
            env.gain.linearRampToValueAtTime(amplitude, time + attack);
            env.gain.exponentialRampToValueAtTime(0.00005, time + life);
            // A soft fundamental and a quieter, slightly stretched overtone.
            for (const [ratio, strength] of [
                [1, 1],
                [2.003, track === 'pines' ? 0.2 : 0.105],
            ]) {
                const osc = ctx.createOscillator();
                osc.frequency.value = key * ratio;
                osc.connect(makeGain(env, strength));
                osc.start(time);
                osc.stop(time + life + 0.04);
            }
        }
        function schedule() {
            if (track === 'off' || !ctx) return;
            const { chords, melody, beat } = scores[track];
            const now = ctx.currentTime;
            if (next < now) next = now + 0.02;
            while (next < now + 0.45) {
                const chord = chords[Math.floor(index / 8) % chords.length];
                const step = index % 8;
                if (!step) {
                    note(chord[0], next, beat * 10, 0.11, 0.32);
                    for (let j = 1; j <= 3; j++) note(chord[j], next + 0.035 * j, beat * 9, 0.042, 0.38);
                }
                const part = melody[index % melody.length];
                if (part !== null) {
                    const high = track === 'pines' && step === 3 && dusk < 0.5 ? 12 : 0;
                    note(
                        chord[part] + high,
                        next,
                        beat * 4.4,
                        0.097 - 0.024 * dusk,
                        track === 'pines' ? 0.032 : 0.085
                    );
                }
                next += beat * (1 + 0.19 * dusk);
                index++;
            }
        }
        function activate(music, water) {
            clearTimeout(closeTimer);
            try {
                if (!ctx && (music !== 'off' || water)) init();
                if (!ctx) return;
                error.textContent = '';
                if (music !== 'off' || water)
                    ctx.resume().catch(() => {
                        error.textContent = 'Tap a track to enable audio.';
                    });
                const now = ctx.currentTime;
                if (track !== music) {
                    clearInterval(timer);
                    const old = input;
                    if (old) {
                        old.gain.setTargetAtTime(0, now, 0.07);
                        setTimeout(() => old.disconnect(), 600);
                    }
                    track = music;
                    input = null;
                    if (track !== 'off') {
                        input = makeGain(tone);
                        input.connect(delay);
                        input.gain.setTargetAtTime(0.95, now, 0.14);
                        next = now + 0.04;
                        index = 0;
                        schedule();
                        timer = setInterval(schedule, 200);
                    }
                }
                surf = water;
                shore.gain.setTargetAtTime(surf ? 0.44 : 0, now, surf ? 0.5 : 0.09);
                buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.score === track));
                waves.setAttribute('aria-checked', surf);
                get('tune').classList.toggle('playing', track !== 'off' || surf);
                if (track === 'off' && !surf)
                    closeTimer = setTimeout(() => {
                        ctx.close();
                        ctx = null;
                    }, 1200);
            } catch {
                error.textContent = 'Audio is unavailable in this browser.';
            }
        }
        buttons.forEach((b) => (b.onclick = () => activate(b.dataset.score, surf)));
        waves.onclick = () => activate(track, !surf);
        volume.oninput = () => {
            if (ctx) output.gain.setTargetAtTime(Number(volume.value) / 100, ctx.currentTime, 0.04);
        };
        function set({ music = track, waves: water = surf, volume: level }) {
            if (level !== undefined) {
                volume.value = String(level);
                volume.oninput();
            }
            // A phone may block the first resume until the next user gesture.
            const retry = ctx?.state === 'suspended' && (music !== 'off' || water);
            if (music !== track || water !== surf || retry) activate(music, water);
        }
        const state = () => ({ music: track, waves: surf, volume: Number(volume.value) });
        return { tint, set, state };
    }
    return { connect, tracks: ['off', ...Object.keys(scores)] };
})();
