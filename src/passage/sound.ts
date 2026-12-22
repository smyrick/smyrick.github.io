import { mediaSession } from './audio-session.ts';
import { element } from './elements.ts';
import { scores, type Track } from './scores.ts';

interface SoundSettings {
    music: Track;
    waves: boolean;
    volume: number;
}

function isTrack(value: string | null | undefined): value is Track {
    return value === 'off' || (!!value && Object.hasOwn(scores, value));
}

// Two sparse instrumental scores, synthesized locally. Respect the browser's autoplay policy.
export const PassageSound = (() => {
    function connect() {
        const get = (id: string) => element('#' + id);
        const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-score]')];
        const resumeButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-resume-audio]')];
        const waves = get('waves'),
            volume = element<HTMLInputElement>('#volume'),
            error = get('audioError');
        let ctx: AudioContext | null = null,
            output: GainNode,
            tone: BiquadFilterNode,
            shore: GainNode,
            foam: AudioBufferSourceNode | null,
            band: BiquadFilterNode | null,
            delay: DelayNode,
            input: GainNode | null,
            dusk = 0;
        let track: Track = 'off',
            surf = false,
            next = 0,
            index = 0,
            timer: number | undefined,
            closeTimer: number | undefined;
        try {
            const saved = localStorage.getItem('passage.music');
            if (isTrack(saved)) track = saved;
        } catch {}
        function reflect() {
            buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.score === track)));
            waves.setAttribute('aria-checked', String(surf));
        }
        function makeGain(to: AudioNode, value = 0) {
            const node = to.context.createGain();
            node.gain.value = value;
            node.connect(to);
            return node;
        }
        let resumeTimer: number | undefined,
            attempt = 0;
        const enabled = () => track !== 'off' || surf;
        function promptRetry(blocked: boolean) {
            error.textContent = blocked ? 'Playback paused by your browser.' : '';
            resumeButtons.forEach((button) => (button.hidden = !blocked));
            get('tune').classList.toggle('playing', enabled() && !blocked);
        }
        function resume(current: AudioContext) {
            const id = ++attempt;
            clearTimeout(resumeTimer);
            promptRetry(false);
            const check = () => {
                if (id !== attempt || current !== ctx || !enabled()) return;
                promptRetry(current.state !== 'running');
            };
            // A blocked iOS resume can remain pending indefinitely without rejecting.
            current.resume().catch(check);
            if (current.state !== 'running') resumeTimer = window.setTimeout(check, 1200);
        }
        function recover() {
            if (document.hidden || !enabled() || !ctx || ctx.state === 'running') return;
            activate(track, surf);
        }
        document.addEventListener('visibilitychange', recover);
        window.addEventListener('pageshow', recover);
        function firstInteraction(event: Event) {
            if (!enabled() || ctx?.state === 'running') return;
            if (
                event.target instanceof Element &&
                event.target.closest('[data-score], #waves, [data-resume-audio]')
            )
                return;
            activate(track, surf);
        }
        for (const event of ['click', 'touchend', 'keydown']) {
            document.addEventListener(event, firstInteraction, { passive: true });
        }
        function init(ctx: AudioContext) {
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
            tint(dusk, true);
        }
        function startSurf(ctx: AudioContext) {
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
        function tint(value: number, force = false) {
            if (!force && Math.abs(value - dusk) < 0.005) return;
            dusk = value;
            if (!ctx) return;
            const now = ctx.currentTime;
            tone.frequency.setTargetAtTime(2700 - 1800 * dusk, now, 0.36);
            band?.frequency.setTargetAtTime(3200 - 2100 * dusk, now, 0.55);
        }
        function note(midi: number, time: number, life: number, amplitude: number, attack: number) {
            if (!input) return;
            const key = 440 * 2 ** ((midi - 69) / 12);
            const env = makeGain(input);
            env.gain.setValueAtTime(0, time);
            env.gain.linearRampToValueAtTime(amplitude, time + attack);
            env.gain.exponentialRampToValueAtTime(0.00005, time + life);
            // A soft fundamental and a quieter, slightly stretched overtone.
            for (const [ratio, strength] of [
                [1, 1],
                [2.003, track === 'pines' ? 0.28 : 0.2],
            ]) {
                const osc = env.context.createOscillator();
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
        function release() {
            ++attempt;
            clearTimeout(resumeTimer);
            clearInterval(timer);
            if (ctx) {
                ctx.onstatechange = null;
                if (ctx.state !== 'closed') ctx.close().catch(() => {});
            }
            ctx = input = band = foam = null;
            track = 'off';
            surf = false;
            mediaSession(false);
        }
        function activate(music: Track, water: boolean) {
            clearTimeout(closeTimer);
            try {
                if (ctx?.state === 'closed') release();
                if (music !== 'off' || water) {
                    mediaSession(true);
                    if (!ctx) {
                        const Audio = window.AudioContext || window.webkitAudioContext;
                        ctx = new Audio();
                        ctx.onstatechange = () => {
                            if (!enabled() || !ctx) return;
                            promptRetry(ctx.state !== 'running');
                        };
                        // Use the original tap before building the filters and ocean noise.
                        resume(ctx);
                        init(ctx);
                    } else if (ctx.state !== 'running') resume(ctx);
                }
                if (!ctx) {
                    track = 'off';
                    reflect();
                    promptRetry(false);
                    return;
                }
                const now = ctx.currentTime;
                if (track !== music || (!input && music !== 'off')) {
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
                        timer = window.setInterval(schedule, 200);
                    }
                }
                surf = water;
                if (surf && !foam) startSurf(ctx);
                // Keep the surf below the score even at full master volume.
                shore.gain.setTargetAtTime(surf ? 0.14 : 0, now, surf ? 0.5 : 0.09);
                reflect();
                promptRetry(false);
                if (!enabled()) closeTimer = window.setTimeout(release, 1200);
            } catch {
                release();
                reflect();
                promptRetry(false);
                error.textContent = 'Audio is unavailable in this browser.';
            }
        }
        resumeButtons.forEach((button) => {
            button.onclick = () => {
                const music = track,
                    water = surf;
                // Some iOS contexts never recover after a phone call or device lock.
                release();
                activate(music, water);
            };
        });
        buttons.forEach(
            (b) =>
                (b.onclick = () => {
                    const score = b.dataset.score;
                    if (!isTrack(score)) return;
                    activate(score, surf);
                    try {
                        localStorage.setItem('passage.music', score);
                    } catch {}
                })
        );
        waves.onclick = () => activate(track, !surf);
        function adjustVolume() {
            if (ctx) output.gain.setTargetAtTime(Number(volume.value) / 100, ctx.currentTime, 0.04);
        }
        volume.oninput = adjustVolume;
        function set({ music = track, waves: water = surf, volume: level }: Partial<SoundSettings>) {
            if (level !== undefined) {
                volume.value = String(level);
                adjustVolume();
            }
            // A phone may block the first resume until the next user gesture.
            const retry = ctx?.state !== 'running' && (music !== 'off' || water);
            if (music !== track || water !== surf || retry) activate(music, water);
        }
        const state = (): SoundSettings => ({ music: track, waves: surf, volume: Number(volume.value) });
        reflect();
        // iOS needs the context created during a real tap. On desktop, attempt
        // playback immediately and retry on the first interaction if suspended.
        const policy = window.navigator?.getAutoplayPolicy?.('audiocontext');
        if (enabled() && (policy === 'allowed' || (!policy && !matchMedia('(pointer: coarse)').matches)))
            activate(track, surf);
        return { tint, set, state };
    }
    return { connect, tracks: ['off', ...(Object.keys(scores) as (keyof typeof scores)[])] as const };
})();
