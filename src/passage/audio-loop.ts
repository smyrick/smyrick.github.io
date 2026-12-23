interface Recording {
    file: string;
    seconds: number;
}

async function decode(ctx: BaseAudioContext, clip: Recording, signal: AbortSignal) {
    const response = await fetch('/audio/' + clip.file + '.mp3', { signal });
    if (!response.ok) throw new Error('Could not load ' + clip.file);
    const bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    return ctx.decodeAudioData(bytes);
}

function play(output: AudioNode, buffer: AudioBuffer, seconds: number) {
    const ctx = output.context;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    // Some WebKit decoders retain MP3 padding. These 48 kHz recordings have
    // 1,105 leading samples. Already gapless decoders start at sample zero.
    const delay = 1105 / 48000;
    source.loopStart = buffer.duration - seconds >= delay ? delay : 0;
    source.loopEnd = Math.min(buffer.duration, source.loopStart + seconds);

    const level = ctx.createGain();
    source.connect(level).connect(output);
    level.gain.value = 0;
    level.gain.setTargetAtTime(1, ctx.currentTime, 0.08);
    source.start(0, source.loopStart);
    return () => {
        level.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        source.stop(ctx.currentTime + 0.4);
    };
}

// Music and shore each own one pending download or one playing source.
export class AudioLoop {
    private output: AudioNode;
    private selected?: Recording;
    private cancel?: () => void;

    constructor(output: AudioNode) {
        this.output = output;
    }

    stop() {
        this.cancel?.();
        this.cancel = undefined;
        this.selected = undefined;
    }

    async select(clip?: Recording) {
        if (clip === this.selected) return;
        this.stop();
        if (!clip) return;

        this.selected = clip;
        const request = new AbortController();
        this.cancel = () => request.abort();
        try {
            const buffer = await decode(this.output.context, clip, request.signal);
            // decodeAudioData can finish after the user has switched tracks.
            if (!request.signal.aborted) this.cancel = play(this.output, buffer, clip.seconds);
        } catch (error) {
            if (request.signal.aborted) return;
            this.stop();
            throw error;
        }
    }
}
