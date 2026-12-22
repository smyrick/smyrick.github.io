import { calculate, format } from './sky-events.ts';
import { element as get } from './elements.ts';
import { SkyCycle } from './sky-cycle.ts';
import { readSetting, remember } from './preferences.ts';

// Local Seattle ephemeris. These illustrated stops deliberately compress the twilight hours.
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

function menu(reduce: MediaQueryList) {
    const settings = get('#settings');
    const trigger = get('#tune');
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

    return () => {
        open(false);
        trigger.focus({ preventScroll: true });
    };
}

function controls(cycle: SkyCycle, reduce: MediaQueryList, select: (which: string) => void) {
    const close = menu(reduce);
    const light = get('#light');
    const sync = get('#sync');
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('#settings [data-scene]')];
    light.onclick = () => select(cycle.toggle);
    for (const button of buttons)
        button.onclick = () => {
            select(button.dataset.scene!);
            close();
        };
    function reflect(mode: string) {
        const label = 'Switch to ' + cycle.toggle;
        light.title = label;
        light.setAttribute('aria-label', label);
        sync.setAttribute('aria-checked', String(mode === 'live'));
        sync.onclick = () => select(mode === 'live' ? cycle.current : 'live');
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scene === mode)));
    }

    return { buttons, reflect };
}

function refreshClock(buttons: HTMLButtonElement[]) {
    const now = new Date(),
        info = calculate(now);
    get('#localTime').textContent = clock.format(now);
    buttons.forEach((b) => {
        const date = info.next[b.dataset.scene!];
        if (!date) return;
        const tomorrow = calendar.format(date) !== calendar.format(now);
        const when = get<HTMLTimeElement>('time', b);
        when.dateTime = date.toISOString();
        when.textContent =
            eventTime.format(date) + (tomorrow ? ' · ' + format({ weekday: 'short' }).format(date) : '');
    });

    return info.phase;
}

function theme(cycle: SkyCycle) {
    let lastLight: boolean | undefined;
    return () => {
        const bright = cycle.bright;
        if (bright === lastLight) return;
        lastLight = bright;
        document.documentElement.classList.toggle('day', bright);
        get<HTMLMetaElement>('meta[name="theme-color"]').content = bright ? '#a8d9da' : '#1d1b40';
    };
}

function watchClock(refresh: () => void) {
    refresh();
    setInterval(refresh, 15000);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) refresh();
    });
}

function connect(redraw: () => void, reduce: MediaQueryList) {
    const saved = readSetting('sky');
    let mode = saved && Object.hasOwn(preset, saved) ? saved : 'live';
    let live = calculate(new Date()).phase;
    const cycle = new SkyCycle(preset[mode] ?? live);
    const colors = theme(cycle);
    const { buttons, reflect } = controls(cycle, reduce, select);
    function select(which: string, persist = true, instant = false) {
        mode = which;
        if (persist) remember('sky', mode);
        cycle.move(preset[mode] ?? live, performance.now(), {
            forward: !['live', 'day', 'night'].includes(mode),
            instant: reduce.matches || instant,
        });
        colors();
        reflect(mode);
        redraw();
    }
    function refresh() {
        live = refreshClock(buttons);
        if (mode === 'live' && !cycle.at(live)) select('live', false);
    }
    colors();
    reflect(mode);
    watchClock(refresh);
    return {
        get mode() {
            return mode;
        },
        select,
        tick(now: number) {
            const frame = cycle.tick(now, reduce.matches);
            colors();
            return frame;
        },
    };
}
export const SeattleSky = { connect, calculate, modes: ['live', ...Object.keys(preset)] };
