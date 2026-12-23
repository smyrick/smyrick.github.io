import { mediaSession } from './audio-session.ts';
import { AudioGraph } from './audio-graph.ts';
import { SoundControls, watchPlayback } from './sound-controls.ts';
import { recordings, type Track } from './recordings.ts';

interface SoundSettings {
    music: Track;
    waves: boolean;
    volume: number;
}

function canAutoplay() {
    // iOS needs the context created during a real tap. On desktop, attempt
    // playback immediately and retry on the first interaction if suspended.
    const policy = window.navigator?.getAutoplayPolicy?.('audiocontext');

    return policy === 'allowed' || (!policy && !matchMedia('(pointer: coarse)').matches);
}

class Playback {
    private controls = new SoundControls();
    private track = this.controls.savedTrack;
    private surf = false;
    private graph?: AudioGraph;
    private dusk = 0;
    private closeTimer?: number;
    private resumeTimer?: number;
    private attempt = 0;

    constructor() {
        this.controls.bind({
            music: (track) => this.activate(track, this.surf),
            waves: () => this.activate(this.track, !this.surf),
            volume: () => this.graph?.adjustVolume(this.controls.volume),
            restart: () => this.restart(),
        });
        watchPlayback(
            () => {
                if (!document.hidden && this.graph) this.retry();
            },
            () => this.retry()
        );
        this.controls.reflect(this.track, this.surf);
        if (this.enabled && canAutoplay()) this.activate(this.track, this.surf);
    }

    private get enabled() {
        return this.track !== 'off' || this.surf;
    }

    private retry() {
        if (this.enabled && this.graph?.ctx.state !== 'running') this.activate(this.track, this.surf);
    }

    private restart() {
        // Some iOS contexts never recover after a phone call or device lock.
        const { track, surf } = this;
        this.release();
        this.activate(track, surf);
    }

    private resume(current: AudioContext) {
        const id = ++this.attempt;
        clearTimeout(this.resumeTimer);
        const check = () => {
            if (id !== this.attempt || current !== this.graph?.ctx || !this.enabled) return;
            if (current.state !== 'running') this.controls.promptRetry(true, true);
        };
        // A blocked iOS resume can remain pending indefinitely without rejecting.
        current.resume().catch(check);
        if (current.state !== 'running') this.resumeTimer = window.setTimeout(check, 1200);
    }

    private ensureGraph() {
        mediaSession(true);
        if (this.graph) {
            if (this.graph.ctx.state !== 'running') this.resume(this.graph.ctx);
            return;
        }
        const Audio = window.AudioContext || window.webkitAudioContext;
        const ctx = new Audio();
        try {
            // Resume during the original tap, before fetching any recordings.
            this.resume(ctx);
            this.graph = new AudioGraph(ctx, this.controls.volume, this.dusk);
        } catch (error) {
            ctx.close().catch(() => {});
            throw error;
        }
        ctx.onstatechange = () => {
            if (this.enabled) this.controls.promptRetry(true, ctx.state !== 'running');
        };
    }

    private release() {
        this.attempt++;
        clearTimeout(this.resumeTimer);
        clearTimeout(this.closeTimer);
        this.graph?.close();
        this.graph = undefined;
        this.track = 'off';
        this.surf = false;
        mediaSession(false);
    }

    private applySources(music: Track, water: boolean) {
        if (this.graph?.ctx.state === 'closed') this.release();
        if (music !== 'off' || water) this.ensureGraph();
        this.graph?.music(music).catch(() => this.loadFailed('music'));
        this.graph?.surf(water).catch(() => this.loadFailed('waves'));
    }

    private loadFailed(channel: 'music' | 'waves') {
        if (channel === 'music') this.activate('off', this.surf);
        else this.activate(this.track, false);
        this.controls.loadFailed(channel);
    }

    private activate(music: Track, water: boolean) {
        clearTimeout(this.closeTimer);
        try {
            this.applySources(music, water);
            this.track = music;
            this.surf = water;
            this.controls.reflect(music, water);
            this.controls.promptRetry(this.enabled, false);
            if (!this.enabled && this.graph) this.closeTimer = window.setTimeout(() => this.release(), 1200);
        } catch {
            this.release();
            this.controls.reflect(this.track, this.surf);
            this.controls.promptRetry(false, false);
            this.controls.unavailable();
        }
    }

    tint(value: number) {
        if (Math.abs(value - this.dusk) < 0.005) return;
        this.dusk = value;
        this.graph?.tint(value);
    }

    set({ music = this.track, waves = this.surf, volume }: Partial<SoundSettings>) {
        if (volume !== undefined) {
            this.controls.volume = volume;
            this.graph?.adjustVolume(this.controls.volume);
        }
        if (music !== this.track || waves !== this.surf) this.activate(music, waves);
        else this.retry();
    }

    state(): SoundSettings {
        return { music: this.track, waves: this.surf, volume: this.controls.volume };
    }
}

export const PassageSound = {
    connect: () => new Playback(),
    tracks: ['off', ...(Object.keys(recordings.music) as (keyof typeof recordings.music)[])] as const,
};
