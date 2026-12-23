import { AudioLoop } from './audio-loop.ts';
import { recordings, type Track } from './recordings.ts';

export class AudioGraph {
    readonly ctx: AudioContext;
    private output: GainNode;
    private tone: BiquadFilterNode;
    private water: BiquadFilterNode;
    private shoreLevel: GainNode;
    private score: AudioLoop;
    private shore: AudioLoop;

    constructor(ctx: AudioContext, volume: number, dusk: number) {
        this.ctx = ctx;
        this.output = ctx.createGain();
        this.output.gain.value = volume / 100;
        this.output.connect(ctx.destination);

        this.tone = ctx.createBiquadFilter();
        this.tone.type = 'highshelf';
        this.tone.frequency.value = 510;
        this.tone.connect(this.output);
        this.score = new AudioLoop(this.tone);

        this.water = ctx.createBiquadFilter();
        this.water.type = 'lowpass';
        this.water.Q.value = -4;
        this.shoreLevel = ctx.createGain();
        this.water.connect(this.shoreLevel).connect(this.output);
        this.shore = new AudioLoop(this.water);
        this.tint(dusk);
    }

    tint(dusk: number) {
        this.tone.gain.setTargetAtTime(-5 * dusk, this.ctx.currentTime, 0.42);
        this.water.frequency.setTargetAtTime(15200 - 11200 * dusk, this.ctx.currentTime, 0.42);
    }

    adjustVolume(volume: number) {
        this.output.gain.setTargetAtTime(volume / 100, this.ctx.currentTime, 0.04);
    }

    music(track: Track) {
        // Lower the waves by 5 dB when they accompany music.
        this.shoreLevel.gain.setTargetAtTime(track === 'off' ? 1 : 0.56, this.ctx.currentTime, 0.23);
        return this.score.select(track === 'off' ? undefined : recordings.music[track]);
    }

    surf(enabled: boolean) {
        return this.shore.select(enabled ? recordings.shore : undefined);
    }

    close() {
        this.score.stop();
        this.shore.stop();
        this.ctx.onstatechange = null;
        if (this.ctx.state !== 'closed') this.ctx.close().catch(() => {});
    }
}
