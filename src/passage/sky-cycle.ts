import { ease } from './easing.ts';

// Phase wraps every two units, from midday through midnight and back.
const wrap = (n: number) => ((n % 2) + 2) % 2;
const darkness = (n: number) => 1 - Math.abs(wrap(n) - 1);

function travel(current: number, destination: number, forward: boolean) {
    let delta = wrap(destination - current);
    if (!forward && delta > 1.0001) delta -= 2;
    if (Math.abs(delta) < 0.00001 || Math.abs(delta - 2) < 0.00001) return 0;
    return delta;
}

export class SkyCycle {
    private phase: number;
    private from: number;
    private target: number;
    private start = 0;
    private duration = 0;
    constructor(initial: number) {
        this.phase = this.from = this.target = initial;
    }

    get bright() {
        return darkness(this.phase) < 0.31;
    }
    get current() {
        return darkness(this.phase) < 0.5 ? 'day' : 'night';
    }
    get toggle() {
        return darkness(this.target) < 0.5 ? 'night' : 'day';
    }

    at(phase: number) {
        return Math.abs(wrap(this.target) - wrap(phase)) <= 0.00001;
    }

    // Named twilight stops move forward. Day and night use the shorter path.
    move(destination: number, now: number, { forward, instant }: { forward: boolean; instant: boolean }) {
        const delta = travel(this.phase, destination, forward);
        this.from = this.phase;
        this.target = this.phase + delta;
        this.start = now;
        this.duration = instant ? 0 : Math.min(4700, 3100 * Math.pow(Math.abs(delta), 0.72));
        if (!this.duration) this.phase = this.target;
    }

    tick(now: number, reduced: boolean) {
        const t = reduced || !this.duration ? 1 : (now - this.start) / this.duration;
        this.phase = t >= 1 ? this.target : this.from + (this.target - this.from) * ease(t);
        return { phase: wrap(this.phase), dusk: darkness(this.phase), moving: t < 1 };
    }
}
