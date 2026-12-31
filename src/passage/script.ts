import { element as $ } from './elements.ts';
import { buildScene } from './scene.ts';
import { start } from './journey.ts';
import { sceneOptions } from './scene-options.ts';
import { Crossing } from './crossing.ts';
import { CrossingLog } from './crossing-log.ts';
import { connectLogChoices } from './log-choices.ts';
import { Shore } from './shore.ts';
import { SeattleSky } from './sky.ts';
import { PassageSound } from './sound.ts';
import { Navigation, viewport } from './navigation.ts';
import { connectPanel } from './scene-panel.ts';
import { installConsole } from './scene-console.ts';

const canvas = $<HTMLCanvasElement>('canvas');
const { journey, reduce, mobile } = viewport;
const { subjects, aliases } = sceneOptions;

let scene: ReturnType<typeof buildScene> | undefined;
let raf = 0;
let clock = 0;
let previous = 0;
const sky = SeattleSky.connect(requestPaint, reduce);
const soundtrack = PassageSound.connect();
let crossing: Crossing;

const log = new CrossingLog(
    () => crossing,
    () => ensureScene().portraits,
    () => sceneLink('writing')
);

function chooseTrip(next: Crossing) {
    crossing = next;
    log.crossingChanged();
    requestPaint();
}

// Keep the scenery when changing ships, including when the log opens before the next frame.
function ensureScene() {
    const ship = crossing.trip.ferry;
    scene ??= buildScene(canvas, mobile.matches, ship);
    scene.selectShip(ship);
    return scene;
}
function resizeScene() {
    if (!scene) return;
    if (journey.hidden) {
        scene = undefined;
        return;
    }
    if (!scene.surface.resize(mobile.matches))
        scene = buildScene(canvas, mobile.matches, crossing.trip.ferry);
    requestPaint();
}
function paintCrossing(now: number, skyView: ReturnType<typeof sky.tick>) {
    const current = ensureScene();
    if (crossing.cameo) Shore.cameo.load(requestPaint);
    if (!reduce.matches) clock += Math.min(60, now - previous) * 0.001;
    previous = now;

    const position = navigation.position(current.surface.height);
    const motionTime = reduce.matches ? 0 : clock;
    const lightChanged = current.paint({ ...position, ...skyView, time: clock, motionTime }, crossing);
    if (lightChanged && log.open) log.dirty = true;
    crossing.observe?.atStop(navigation.stop, position.progress);
    log.repaint(motionTime);
}
function frame(now: number) {
    raf = 0;
    const skyView = sky.tick(now);
    soundtrack.tint(skyView.dusk);

    // The first route creates the canvas only after its stylesheet has loaded.
    const visible = scene && !journey.hidden;
    if (visible) paintCrossing(now, skyView);
    if (skyView.moving || (visible && !reduce.matches)) requestPaint();
}
function requestPaint() {
    if (!raf) raf = requestAnimationFrame(frame);
}

function visuals() {
    return { ...crossing.picks, time: sky.mode };
}
function sceneState() {
    return {
        ...visuals(),
        section: navigation.stop || 'home',
        ...soundtrack.state(),
    };
}
function setScene(changes: unknown) {
    const patch = sceneOptions.validate(changes);
    const next = crossing.withSubjects(patch);
    if (next !== crossing) chooseTrip(next);
    if (patch.time && patch.time !== sky.mode) {
        sky.select(patch.time, false);
        log.dirty = true;
    }
    if ('music' in patch || 'waves' in patch || 'volume' in patch) soundtrack.set(patch);
    if (patch.section) navigation.jump(patch.section);
    syncControls();
    return sceneState();
}
function sceneLink(section?: string) {
    const state = sceneState();
    const url = new URL(location.href);
    url.search = '';
    for (const key of [...subjects, 'time'] as const) url.searchParams.set(key, String(state[key]));
    url.hash = section ?? state.section;
    return url.href;
}
function randomize(reset = false) {
    log.close();
    const url = new URL(location.href);
    for (const key of [...subjects, ...Object.keys(aliases), 'pier']) url.searchParams.delete(key);
    if (reset) url.searchParams.delete('time');
    if (url.hash === '#portrait') url.hash = 'home';
    if (url.href !== location.href) history.replaceState(history.state, '', url.href);
    chooseTrip(Crossing.draw('reroll', {}, crossing));
    if (reset) {
        sky.select('live');
        return setScene({ music: 'off', waves: false, volume: 18, section: 'home' });
    }
    syncControls();
    return sceneState();
}
function loadScene(params: URLSearchParams) {
    const patch = sceneOptions.fromLink(params);
    const shared = subjects.some((key) => Object.hasOwn(patch, key));
    chooseTrip(Crossing.draw(shared ? 'shared' : 'random', patch, crossing));
    if (patch.time) sky.select(patch.time, false, true);
}

const actions = { sceneState, setScene, sceneLink, randomize };
const { showControls, syncControls } = connectPanel(actions);
connectLogChoices(setScene);

const navigation = new Navigation({ requestPaint, syncControls, ensureScene });
installConsole(actions, showControls);

start({ visuals, setScene, navigation, loadScene, resizeScene, requestPaint, showControls, syncControls });
