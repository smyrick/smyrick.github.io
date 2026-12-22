import { makeGain, startScore } from './sequencer.ts';
import type { Track } from './scores.ts';

function startSurf(ctx: AudioContext, shore: GainNode) {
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
    const foam = ctx.createBufferSource();
    foam.buffer = wash;
    foam.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'lowpass';
    band.Q.value = 0.12;
    foam.connect(band);
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 125;
    band.connect(highpass);
    highpass.connect(shore);
    foam.start();

    return band;
}

function filters(ctx: AudioContext, volume: number) {
    const output = makeGain(ctx.destination, volume / 100);
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.Q.value = 0.15;
    tone.connect(output);
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.43;
    const feedback = makeGain(delay, 0.25);
    delay.connect(feedback);
    delay.connect(makeGain(tone, 0.24));
    const shore = makeGain(output);

    return { output, tone, delay, shore };
}

// Music and surf share the master volume. Only the music passes through the delay.
export class AudioGraph {
    readonly ctx: AudioContext;
    private nodes: ReturnType<typeof filters>;
    private band?: BiquadFilterNode;
    private dusk: number;
    private track: Track = 'off';
    private stopScore?: () => void;

    constructor(ctx: AudioContext, volume: number, dusk: number) {
        this.ctx = ctx;
        this.nodes = filters(ctx, volume);
        this.dusk = dusk;
        this.tint(dusk);
    }

    tint(dusk: number) {
        this.dusk = dusk;
        const now = this.ctx.currentTime;
        this.nodes.tone.frequency.setTargetAtTime(2700 - 1800 * dusk, now, 0.36);
        this.band?.frequency.setTargetAtTime(3200 - 2100 * dusk, now, 0.55);
    }

    adjustVolume(volume: number) {
        this.nodes.output.gain.setTargetAtTime(volume / 100, this.ctx.currentTime, 0.04);
    }

    music(track: Track) {
        if (track === this.track) return;
        this.stopScore?.();
        this.stopScore = undefined;
        this.track = track;
        if (track === 'off') return;
        const input = makeGain(this.nodes.tone);
        input.connect(this.nodes.delay);
        input.gain.setTargetAtTime(0.95, this.ctx.currentTime, 0.14);
        this.stopScore = startScore({ track, input, dusk: () => this.dusk });
    }

    surf(enabled: boolean) {
        if (enabled && !this.band) {
            this.band = startSurf(this.ctx, this.nodes.shore);
            this.tint(this.dusk);
        }
        // Keep the surf below the score even at full master volume.
        this.nodes.shore.gain.setTargetAtTime(enabled ? 0.14 : 0, this.ctx.currentTime, enabled ? 0.5 : 0.09);
    }

    close() {
        this.stopScore?.();
        this.ctx.onstatechange = null;
        if (this.ctx.state !== 'closed') this.ctx.close().catch(() => {});
    }
}
