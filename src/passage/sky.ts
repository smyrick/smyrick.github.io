import { calculate, format } from './sky-events.ts';
import { element as get } from './elements.ts';

// Local Seattle ephemeris. These illustrated stops deliberately compress the twilight hours.
export const SeattleSky = (() => {
    const clock = format({ hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    const eventTime = format({ hour: 'numeric', minute: '2-digit' });
    const calendar = format({ year: 'numeric', month: 'numeric', day: 'numeric' });
    const preset: Record<string, number> = {
        day: 0,
        sunset: 0.36,
        moonrise: 0.64,
        night: 1,
        moonset: 1.36,
        sunrise: 1.64,
    };
    const wrap = (n: number) => ((n % 2) + 2) % 2;
    const darkness = (n: number) => 1 - Math.abs(wrap(n) - 1);
    function connect(redraw: () => void, reduce: MediaQueryList) {
        const trigger = get('#tune'),
            settings = get('#settings'),
            light = get('#light');
        const sync = get('#sync'),
            buttons = [...settings.querySelectorAll<HTMLButtonElement>('[data-scene]')];
        let mode = 'live';
        try {
            const saved = localStorage.getItem('passage.sky');
            if (saved && Object.hasOwn(preset, saved)) mode = saved;
        } catch {}
        let live = calculate(new Date()).phase;
        let phase = preset[mode] ?? live,
            target = phase,
            from = phase,
            start = 0,
            duration = 0,
            lastLight: boolean | undefined;
        function colors() {
            const bright = darkness(phase) < 0.31;
            if (bright === lastLight) return;
            lastLight = bright;
            document.documentElement.classList.toggle('day', bright);
            get<HTMLMetaElement>('meta[name="theme-color"]').content = bright ? '#a8d9da' : '#1d1b40';
        }
        function reflect() {
            const label = darkness(target) < 0.5 ? 'Switch to night' : 'Switch to day';
            light.title = label;
            light.setAttribute('aria-label', label);
            sync.setAttribute('aria-checked', String(mode === 'live'));
            buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scene === mode)));
        }
        function move(value: number, forward = false, instant = false) {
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
        function select(which: string, persist = true, instant = false) {
            mode = which;
            if (persist)
                try {
                    localStorage.setItem('passage.sky', mode);
                } catch {}
            move(preset[mode] ?? live, mode !== 'live' && mode !== 'day' && mode !== 'night', instant);
        }
        function open(show: boolean) {
            settings.hidden = !show;
            trigger.setAttribute('aria-expanded', String(show));
            if (show && !reduce.matches)
                settings.animate(
                    [
                        { opacity: 0, transform: 'translateY(-7px)' },
                        { opacity: 1, transform: 'none' },
                    ],
                    { duration: 190, easing: 'ease-out' }
                );
        }
        trigger.onclick = () => open(Boolean(settings.hidden));
        function closeOutside(event: Event) {
            if (event.target instanceof Element && !event.target.closest('.options') && !settings.hidden)
                open(false);
        }
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('focusin', closeOutside);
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
                    select(b.dataset.scene!);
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
                const date = info.next[b.dataset.scene!];
                if (!date) return;
                const tomorrow = calendar.format(date) !== calendar.format(now);
                const when = get<HTMLTimeElement>('time', b);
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
            tick(now: number) {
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
