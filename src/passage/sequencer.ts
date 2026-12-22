import { scores, type Track } from './scores.ts';

export function makeGain(to: AudioNode, value = 0) {
    const node = to.context.createGain();
    node.gain.value = value;
    node.connect(to);
    return node;
}

type Song = Exclude<Track, 'off'>;
interface Instrument {
    track: Song;
    input: GainNode;
    dusk: () => number;
}

function note(
    { input, track }: Instrument,
    midi: number,
    { time, life, amplitude, attack }: { time: number; life: number; amplitude: number; attack: number }
) {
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

function playChord(instrument: Instrument, chord: number[], time: number) {
    const { beat } = scores[instrument.track];
    note(instrument, chord[0], { time, life: beat * 10, amplitude: 0.11, attack: 0.32 });
    for (let j = 1; j <= 3; j++) {
        note(instrument, chord[j], {
            time: time + 0.035 * j,
            life: beat * 9,
            amplitude: 0.042,
            attack: 0.38,
        });
    }
}

function playBeat(instrument: Instrument, index: number, time: number) {
    const { track } = instrument;
    const dusk = instrument.dusk();
    const { chords, melody, beat } = scores[track];
    const chord = chords[Math.floor(index / 8) % chords.length];
    const step = index % 8;
    if (!step) playChord(instrument, chord, time);
    const part = melody[index % melody.length];
    if (part !== null) {
        const high = track === 'pines' && step === 3 && dusk < 0.5 ? 12 : 0;
        note(instrument, chord[part] + high, {
            time,
            life: beat * 4.4,
            amplitude: 0.097 - 0.024 * dusk,
            attack: track === 'pines' ? 0.032 : 0.085,
        });
    }
    return beat * (1 + 0.19 * dusk);
}

// Schedule ahead on the audio clock. After a suspended tab wakes up, skip the missed beats.
export function startScore(instrument: Instrument) {
    const { input } = instrument;
    const ctx = input.context;
    let next = ctx.currentTime + 0.04;
    let index = 0;
    function schedule() {
        const now = ctx.currentTime;
        if (next < now) next = now + 0.02;
        while (next < now + 0.45) {
            next += playBeat(instrument, index, next);
            index++;
        }
    }
    schedule();
    const timer = window.setInterval(schedule, 200);
    return () => {
        clearInterval(timer);
        input.gain.setTargetAtTime(0, ctx.currentTime, 0.07);
        window.setTimeout(() => input.disconnect(), 600);
    };
}
