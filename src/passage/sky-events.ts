import { getMoonTimes, getTimes } from 'suncalc';

const lat = 47.6062,
    lon = -122.3321;

export const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', ...options });
const calendar = format({ year: 'numeric', month: 'numeric', day: 'numeric' });
const offsets = format({ timeZoneName: 'longOffset' });
const dayLength = 86400000;
let cache: { day: string; events: Record<string, Date[]> } | undefined;
function eventsOn(now: Date, day: string) {
    if (day === cache?.day) return cache.events;
    // Find the next occurrence even on days without a moonrise or moonset.
    const values: Record<string, Date[]> = { sunrise: [], sunset: [], moonrise: [], moonset: [] };
    for (let shift = -1; shift <= 3; shift++) {
        const date = new Date(+now + shift * dayLength);
        const offsetName = offsets.formatToParts(date).find((p) => p.type === 'timeZoneName')!.value;
        const offset = parseInt(offsetName.slice(3), 10) * 60;
        const sun = getTimes(date, lat, lon, 0, offset);
        const moon = getMoonTimes(date, lat, lon, offset);
        const times = {
            sunrise: sun.sunrise,
            sunset: sun.sunset,
            moonrise: moon.rise,
            moonset: moon.set,
        };
        for (const [name, time] of Object.entries(times)) if (time) values[name].push(time);
    }
    cache = { day, events: values };
    return values;
}

export function calculate(now: Date) {
    const day = calendar.format(now);
    const events = eventsOn(now, day);
    const onDate = (name: 'sunrise' | 'sunset') => {
        const time = events[name].find((t) => calendar.format(t) === day);
        if (!time) throw new Error('Missing Seattle ' + name + ' for ' + day);
        return time;
    };
    const sunrise = +onDate('sunrise'),
        sunset = +onDate('sunset');
    const midway = (sunset + sunrise) / 2;
    const minutes = (+now - (+now < midway ? sunrise : sunset)) / 60000;
    const distance = Math.abs(minutes);
    const daytime = +now >= sunrise && +now < sunset;
    const half = (daytime ? sunset - sunrise : dayLength - (sunset - sunrise)) / 120000;
    const span = Math.min(1, Math.max(0, (distance - 42) / (half - 42)));
    const travel = daytime
        ? 0.36 * Math.pow(1 - Math.min(1, distance / half), 1.9)
        : 0.36 + 0.28 * Math.min(1, distance / 42) + 0.36 * Math.sin(span * Math.PI * 0.5);
    const phase = +now < midway ? 2 - travel : travel;
    const next: Partial<Record<string, Date>> = {};
    for (const [name, times] of Object.entries(events)) {
        const time = times.find((t) => +t >= +now);
        if (time) next[name] = time;
    }
    return { phase, next, sunrise, sunset };
}
