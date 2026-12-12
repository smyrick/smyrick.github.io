import './suncalc.js';

// Local Seattle ephemeris. These illustrated stops deliberately compress the twilight hours.
export const SeattleSky = (() => {
    const { SunCalc } = globalThis;
    const lat = 47.6062,
        lon = -122.3321,
        zone = 'America/Los_Angeles';
    const format = (options) => new Intl.DateTimeFormat('en-US', { timeZone: zone, ...options });
    const clock = format({ hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    const eventTime = format({ hour: 'numeric', minute: '2-digit' });
    const calendar = format({ year: 'numeric', month: 'numeric', day: 'numeric' });
    const offsets = format({ timeZoneName: 'longOffset' });
    const preset = { day: 0, sunset: 0.36, moonrise: 0.64, night: 1, moonset: 1.36, sunrise: 1.64 };
    const wrap = (n) => ((n % 2) + 2) % 2;
    const darkness = (n) => 1 - Math.abs(wrap(n) - 1);
    const dayLength = 86400000;
    let lastDay, events;
    function calculate(now) {
        const day = calendar.format(now);
        if (day !== lastDay) {
            // Find the next occurrence even on days without a moonrise or moonset.
            const values = { sunrise: [], sunset: [], moonrise: [], moonset: [] };
            for (let shift = -1; shift <= 3; shift++) {
                const date = new Date(+now + shift * dayLength);
                const offsetName = offsets.formatToParts(date).find((p) => p.type === 'timeZoneName').value;
                const offset = parseInt(offsetName.slice(3), 10) * 60;
                const sun = SunCalc.getTimes(date, lat, lon, 0, offset);
                const moon = SunCalc.getMoonTimes(date, lat, lon, offset);
                const times = {
                    sunrise: sun.sunrise,
                    sunset: sun.sunset,
                    moonrise: moon.rise,
                    moonset: moon.set,
                };
                for (const [name, time] of Object.entries(times)) if (time) values[name].push(time);
            }
            lastDay = day;
            events = values;
        }
        const onDate = (name) => events[name].find((t) => calendar.format(t) === day);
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
        const next = {};
        for (const [name, times] of Object.entries(events)) {
            const time = times.find((t) => +t >= +now);
            if (time) next[name] = time;
        }
        return { phase, next, sunrise, sunset };
    }
    function connect(redraw, reduce) {
        const get = (s) => document.querySelector(s);
        const trigger = get('#tune'),
            settings = get('#settings'),
            light = get('#light');
        const sync = get('#sync'),
            buttons = [...settings.querySelectorAll('[data-scene]')];
        let mode = 'live';
        try {
            const saved = localStorage.getItem('passage.sky');
            if (Object.hasOwn(preset, saved)) mode = saved;
        } catch {}
        let live = calculate(new Date()).phase;
        let phase = preset[mode] ?? live,
            target = phase,
            from = phase,
            start = 0,
            duration = 0,
            lastLight;
        function colors() {
            const bright = darkness(phase) < 0.31;
            if (bright === lastLight) return;
            lastLight = bright;
            document.documentElement.classList.toggle('day', bright);
            get('meta[name="theme-color"]').content = bright ? '#a8d9da' : '#1d1b40';
        }
        function reflect() {
            const label = darkness(target) < 0.5 ? 'Switch to night' : 'Switch to day';
            light.title = label;
            light.setAttribute('aria-label', label);
            sync.setAttribute('aria-checked', mode === 'live');
            buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.scene === mode));
        }
        function move(value, forward = false, instant = false) {
            let delta = wrap(value - phase);
            if (!forward && delta > 1.0001) delta -= 2;
            if (Math.abs(delta) < 0.00001 || Math.abs(delta - 2) < 0.00001) delta = 0;
            from = phase;
            target = phase + delta;
            start = performance.now();
            duration = reduce.matches || instant ? 0 : Math.min(4700, 3100 * Math.pow(Math.abs(delta), 0.72));
            if (duration === 0) {
                phase = target;
                colors();
            }
            reflect();
            redraw();
        }
        function select(which, persist = true, instant = false) {
            mode = which;
            if (persist)
                try {
                    localStorage.setItem('passage.sky', mode);
                } catch {}
            move(preset[mode] ?? live, mode !== 'live' && mode !== 'day' && mode !== 'night', instant);
        }
        function open(show) {
            settings.hidden = !show;
            trigger.setAttribute('aria-expanded', show);
            if (show && !reduce.matches)
                settings.animate(
                    [
                        { opacity: 0, transform: 'translateY(-7px)' },
                        { opacity: 1, transform: 'none' },
                    ],
                    { duration: 190, easing: 'ease-out' }
                );
        }
        trigger.onclick = () => open(settings.hidden);
        document.addEventListener('pointerdown', (e) => {
            if (!settings.hidden && !e.target.closest('.options')) open(false);
        });
        document.addEventListener('focusin', (e) => {
            if (!settings.hidden && !e.target.closest('.options')) open(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !settings.hidden) {
                open(false);
                trigger.focus({ preventScroll: true });
            }
        });
        light.onclick = () => select(darkness(target) < 0.5 ? 'night' : 'day');
        sync.onclick = () => select(mode === 'live' ? (darkness(phase) < 0.5 ? 'day' : 'night') : 'live');
        buttons.forEach(
            (b) =>
                (b.onclick = () => {
                    select(b.dataset.scene);
                    open(false);
                    trigger.focus({ preventScroll: true });
                })
        );
        function refresh() {
            const now = new Date(),
                info = calculate(now);
            live = info.phase;
            get('#localTime').textContent = clock.format(now);
            buttons.forEach((b) => {
                const date = info.next[b.dataset.scene];
                if (!date) return;
                const tomorrow = calendar.format(date) !== calendar.format(now);
                const when = b.querySelector('time');
                when.dateTime = date.toISOString();
                when.textContent =
                    eventTime.format(date) +
                    (tomorrow ? ' · ' + format({ weekday: 'short' }).format(date) : '');
            });
            if (mode === 'live' && Math.abs(wrap(target) - wrap(live)) > 0.00001) move(live);
        }
        colors();
        reflect();
        refresh();
        setInterval(refresh, 15000);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) refresh();
        });
        return {
            get mode() {
                return mode;
            },
            select,
            tick(now) {
                const t =
                    reduce.matches || !duration ? 1 : Math.max(0, Math.min(1, (now - start) / duration));
                phase = t === 1 ? target : from + (target - from) * t * t * (3 - 2 * t);
                colors();
                return { phase: wrap(phase), dusk: darkness(phase), moving: t < 1 };
            },
        };
    }
    return { connect, calculate, modes: ['live', ...Object.keys(preset)] };
})();
