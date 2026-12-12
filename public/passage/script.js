import { FerryArt } from './ferries.js';
import { Shore } from './shore.js';
import { SeattleSky } from './sky.js';
import { PassageSound } from './sound.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('canvas');
const homeTitle = document.title;
const journey = $('#journey'),
    reader = $('article');
const stops = ['home', 'writing', 'talks', 'sites'];
const sections = stops.map((stop) => $('#' + stop));
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const mobile = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
let lastStop = '',
    draw,
    raf,
    clock = 0,
    previous = 0,
    paintLog,
    paintPortrait,
    resizeScene;
const sky = SeattleSky.connect(requestPaint, reduce);
const soundtrack = PassageSound.connect();

// The weights are for this illustration, independent of actual WSF assignments.
// Name, class, draw weight, and WSDOT VesselWatch abbreviation.
const fleet = [
    ['Tacoma', 'Jumbo Mark II', 17, 'TAC'],
    ['Wenatchee', 'Jumbo Mark II', 15, 'WEN'],
    ['Puyallup', 'Jumbo Mark II', 14, 'PUY'],
    ['Chimacum', 'Olympic', 12, 'CHI'],
    ['Suquamish', 'Olympic', 9, 'SUQ'],
    ['Tokitae', 'Olympic', 10, 'TOK'],
    ['Samish', 'Olympic', 8, 'SAM'],
    ['Salish', 'Kwa-di Tabil', 6, 'SAL'],
    ['Kennewick', 'Kwa-di Tabil', 5, 'KEN'],
    ['Chetzemoka', 'Kwa-di Tabil', 4, 'CHZ'],
];
const birds = [
    ['Glaucous-winged gulls', 54],
    ['Bald eagle', 16],
    ['Canada geese', 30],
];
const swimmers = [
    ['Orca pair', 32],
    ['Harbor seals', 54],
    ['Humpback whale', 14],
];
const guide = $('#guide');
function readSetting(key) {
    try {
        return localStorage.getItem('passage.' + key);
    } catch {
        return null;
    }
}
function remember(key, value) {
    try {
        localStorage.setItem('passage.' + key, value);
    } catch {}
}
// After i, the chance of j is w[j] / (total - w[i]). The long-run frequency
// of i is proportional to w[i] * (total - w[i]), making i → j and j → i
// equally frequent. Start with those same odds when there's no history.
function crossingDraw(weights) {
    const sum = (values) => values.reduce((a, b) => a + b, 0);
    const total = sum(weights);
    const rates = weights.map((weight) => weight * (total - weight));
    const scale = sum(rates);
    // Distribute the leftover points by largest remainder so the labels total 100%.
    const shares = rates.map((rate) => (100 * rate) / scale);
    const labels = shares.map(Math.floor);
    const remainder = (i) => shares[i] - labels[i];
    const order = shares.map((_, i) => i).sort((a, b) => remainder(b) - remainder(a));
    for (const i of order.slice(0, 100 - sum(labels))) labels[i]++;
    return {
        chance: (index) => rates[index] / scale,
        label: (index) => labels[index] + '%',
        pick(previous) {
            const skip = Number.isInteger(previous) && weights[previous] ? previous : -1;
            const pool = skip === -1 ? rates : weights;
            let roll = Math.random() * (skip === -1 ? scale : total - weights[skip]);
            for (let i = 0; i < pool.length; i++) {
                if (i === skip) continue;
                roll -= pool[i];
                if (roll < 0) return i;
            }
        },
    };
}
// Keep the four illustrated groups in trip order. The ledge is a separate bonus.
const collections = [
    fleet.map(([name, kind, weight]) => ({ name: 'M/V ' + name, place: kind, weight })),
    birds.map(([name, weight]) => ({ name, place: 'In the sky', weight })),
    swimmers.map(([name, weight]) => ({ name, place: 'At sea', weight })),
    Shore.wildlife,
];
const draws = collections.map((group) => crossingDraw(group.map((entry) => entry.weight)));
const cameoRate = 0.01;
// Every sighting is followed by one ineligible trip.
const cameoFrequency = cameoRate / (1 + cameoRate);
let trip, visitor, paintedShip;
const hasCameo = () => trip[4] === 1;
function planTrip() {
    const last = trip || readSetting('trip')?.split(',').map(Number) || [];
    const cameo = last[4] !== 1 && Math.random() < cameoRate;
    chooseTrip([...draws.map((draw, i) => draw.pick(last[i])), Number(cameo)]);
    remember('trip', trip.join(','));
}
function chooseTrip(next) {
    trip = next;
    visitor = Shore.wildlife[trip[3]];
    logDirty = true;
    requestPaint();
}
const comboPercent = (chance) => (chance < 0.01 ? '<1%' : Math.round(chance * 100) + '%');
const ratio = (chance) => '1 in ' + Math.round(1 / chance).toLocaleString('en-US');
function updateCameoEntry() {
    const entry = $('#cameoEntry');
    if (!hasCameo()) {
        entry?.remove();
    } else if (!entry) {
        const row = $('#specialSighting').content.cloneNode(true);
        row.querySelector('#cameoName').textContent = Shore.cameo.name;
        row.querySelector('#cameoChance').textContent = Math.round(cameoFrequency * 100) + '%';
        guide.querySelector('.manifest').append(row);
    }
}
function describeTrip() {
    const chances = draws.map((draw, i) => draw.chance(trip[i]));
    const [ferry, bird, marine, shore] = chances;
    const wildlife = bird * marine * shore;
    const full = ferry * wildlife * (hasCameo() ? cameoFrequency : 1 - cameoFrequency);
    const [, kind, , code] = fleet[trip[0]];
    $('#ferryLabel').textContent = code + ' · ' + kind + ' class';
    updateCameoEntry();
    draws.forEach((draw, i) => {
        $('#' + subjects[i] + 'Name').textContent = collections[i][trip[i]].name;
        $('#' + subjects[i] + 'Chance').textContent = draw.label(trip[i]);
    });
    $('#wildlifeOdds').textContent = comboPercent(wildlife);
    $('#wildlifeRatio').textContent = ratio(wildlife);
    $('#fullPercent').textContent = comboPercent(full);
    $('#crossingOdds').textContent = ratio(full);
    $('#rarity').textContent = hasCameo()
        ? 'You found us!'
        : full < 1 / 2000
          ? 'An exceptionally rare find!'
          : full < 1 / 800
            ? 'A rare crossing!'
            : 'Nice catch!';
}
function paintCameo(time) {
    const portrait = $('#cameoArt');
    const entry = portrait.getContext('2d');
    entry.clearRect(0, 0, portrait.width, portrait.height);
    const { width, height, seat, draw } = Shore.cameo;
    const scale = Math.min(portrait.width / width, portrait.height / height);
    draw(entry, portrait.width / 2, (portrait.height - height * scale) / 2 + seat * scale, scale, time);
}
function showLog() {
    if (!draw || paintedShip !== trip[0]) rebuild();
    paintLog();
    guide.showModal();
    guide.querySelector('.log-body').scrollTop = 0;
}
$('#log').onclick = showLog;
$('#dismiss').onclick = () => guide.close();
guide.addEventListener('close', () => showNote(null));
guide.addEventListener('click', (e) => {
    if (e.target !== guide) return;
    const r = guide.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) guide.close();
});
// The collection is illustrated only when someone opens it.
function fillCatalog(list) {
    const groups = list.id === 'fleetGuide' ? [0] : [1, 2, 3];
    for (const group of groups) {
        collections[group].forEach(({ name, place }, index) => {
            const item = document.createElement('li');
            const picture = document.createElement('canvas');
            const ship = group === 0;
            picture.width = ship ? 900 : 300;
            picture.height = ship ? 312 : 200;
            picture.className = subjects[group];
            picture.setAttribute('aria-hidden', 'true');
            paintPortrait(picture, subjects[group], index);
            const label = document.createElement('small');
            const category = ship ? fleet[index][3] + ' · ' + place : place;
            label.textContent = category + ' · ' + draws[group].label(index);
            item.append(picture, name, label);
            if (ship && fleet[index - 1]?.[1] !== place) {
                const clue = document.createElement('p');
                clue.className = 'fleet-clue';
                const heading = document.createElement('strong');
                heading.textContent = place + ' class';
                clue.append(heading, FerryArt.classes[place].clue);
                item.prepend(clue);
            }
            item.dataset.group = group;
            item.dataset.index = index;
            list.append(item);
        });
    }
}
function markSightings() {
    for (const item of guide.querySelectorAll('.catalog li')) {
        const selected = trip[item.dataset.group] === Number(item.dataset.index);
        item.setAttribute('aria-current', selected);
    }
}
const noteButtons = guide.querySelectorAll('.log-links button');
function showNote(selected) {
    for (const button of noteButtons) {
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        const open = selected === button;
        button.setAttribute('aria-expanded', open);
        panel.hidden = !open;
        if (open && panel.matches('.catalog') && !panel.children.length) fillCatalog(panel);
    }
    if (selected) {
        markSightings();
        $('.log-notes').scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'instant' : 'smooth' });
    }
}
for (const button of noteButtons) {
    button.onclick = () => showNote(button.getAttribute('aria-expanded') === 'true' ? null : button);
}

function active(stop) {
    if (stop === lastStop) return;
    lastStop = stop;
    if (!$('#controls').hidden) syncControls();
    links.forEach((a, i) =>
        stops[i] === stop ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')
    );
}
function route() {
    const post = location.hash.startsWith('#blog/')
        ? document.getElementById('post-' + location.hash.slice(6))
        : null;
    const back = post?.dataset.type === 'talk' ? 'talks' : 'writing';
    document.body.classList.toggle('is-reading', !!post);
    document.body.classList.remove('at-sea');
    document.title = post ? post.dataset.title + ' • ' + homeTitle : homeTitle;
    journey.hidden = !!post;
    reader.hidden = !post;
    reader.replaceChildren();
    if (post) {
        reader.append(post.content.cloneNode(true));
        active(back);
        window.scrollTo(0, 0);
    } else {
        const stop = stops.find((s) => location.hash === '#' + s) || 'home';
        if (!draw) rebuild();
        $('#' + stop).scrollIntoView();
        active(stop);
        requestPaint();
        if (guide.open) guide.close();
    }
}
document.addEventListener('click', (event) => {
    const a = event.target.closest('a[href^="#"], a[data-slug]');
    if (
        !a ||
        event.defaultPrevented ||
        event.button > 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
    )
        return;
    if (a.hasAttribute('data-slug')) {
        event.preventDefault();
        const id = a.closest('section').id;
        history.replaceState(null, '', '#' + id);
        location.hash = 'blog/' + a.dataset.slug;
    } else if (reader.hidden && stops.includes(a.hash.slice(1))) {
        event.preventDefault();
        if (location.hash !== a.hash) history.pushState(null, '', a.hash);
        $(a.hash).scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' });
    }
});
reduce.addEventListener('change', requestPaint);

function paper() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 240;
    const ctx = tile.getContext('2d');
    const bits = ctx.createImageData(240, 240);
    for (let i = 0; i < bits.data.length; i += 4) {
        bits.data[i] = bits.data[i + 1] = bits.data[i + 2] = Math.random() * 256;
        bits.data[i + 3] = 255;
    }
    ctx.putImageData(bits, 0, 0);
    document.documentElement.style.setProperty('--grain', 'url(' + tile.toDataURL() + ')');
}
const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const mix = (a, b, t) => a + (b - a) * t;
function buildScene() {
    const small = mobile.matches;
    const ship = trip[0];
    paintedShip = ship;
    let lighting = 0;
    const vesselScale = (index) => FerryArt.classes[fleet[index][1]].scale;
    const W = small ? 1000 : 1600,
        viewportWidth = canvas.clientWidth;
    const units = W / viewportWidth;
    let fullHeight = canvas.clientHeight * units;
    // Limit the pixels repainted on high-density phones. Text stays native resolution.
    const px = Math.min(small ? 1.5 : 2, window.devicePixelRatio, 2400 / viewportWidth) / units;
    canvas.width = Math.round(W * px);
    canvas.height = Math.round(fullHeight * px);
    let c = canvas.getContext('2d', { alpha: false });
    c.scale(px, px);
    let seed = 187;
    const rand = (a = 0, b = 1) =>
        a + (b - a) * ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    const dayPaint = {
        day: true,
        glow: '#c7ece5',
        peach: '#ffe3b5',
        fir: '#124550',
        deep: '#072f3b',
        harbor: '#32727a',
    };
    const nightPaint = {
        day: false,
        glow: '#ffe699',
        peach: '#ff9b66',
        fir: '#181935',
        deep: '#0d1128',
        harbor: '#34274b',
    };
    const light = '#fff4cf',
        peach = '#ffbb89',
        fir = '#133247',
        deep = '#0d182b',
        glow = '#ffe699',
        sy = 1;
    const gradient = (y1, y2, ...colors) => {
        const g = c.createLinearGradient(0, y1, 0, y2);
        colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
        return g;
    };
    const fill = (color, d) => {
        c.fillStyle = color;
        c.fill(typeof d === 'string' ? new Path2D(d) : d);
    };
    const line = (color, d, w = 1) => {
        c.strokeStyle = color;
        c.lineWidth = w;
        c.stroke(typeof d === 'string' ? new Path2D(d) : d);
    };
    const rect = (color, x, y, w, h) => {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
    };
    const circle = (color, x, y, r) => {
        const p = new Path2D();
        p.arc(x, y, r, 0, 7);
        fill(color, p);
    };
    const at = (x, y, s, fn, hs = s) => {
        c.save();
        c.translate(x, y);
        c.scale(s, hs);
        fn();
        c.restore();
    };
    const scatter = (count, fn) => {
        for (let i = 0; i < count; i++) fn(i);
    };
    function ridge(color, points, bottom, rough = 2) {
        const path = new Path2D();
        const edge = [];
        function split(x, y, u, v) {
            if (u - x < 3) {
                edge.push([x, y]);
                return;
            }
            const mid = (x + u) / 2,
                high = (y + v) / 2 + rand(-rough, rough) * Math.sqrt(u - x) * 0.44;
            split(x, y, mid, high);
            split(mid, high, u, v);
        }
        points.slice(1).forEach(([u, v], i) => split(...points[i], u, v));
        edge.push(points.at(-1));
        path.moveTo(points[0][0], bottom);
        edge.forEach(([x, y]) => path.lineTo(x, y));
        path.lineTo(points.at(-1)[0], bottom);
        fill(color, path);
        return edge;
    }
    const forest = (color, points, bottom, height) => {
        const edge = ridge(color, points, bottom);
        edge.forEach(([x, y]) => {
            const h = rand(height * 0.3, height);
            fill(color, `M${x - h * 0.27} ${y + 2}l${h * 0.27} ${-h}l${h * 0.27} ${h}Z`);
        });
    };
    const wave = (color, x, y, width, height) => {
        fill(
            color,
            `M${x - width / 2} ${y}l${width * 0.3} ${-height * 0.5}h${width * 0.24}l${width * 0.46} ${height * 0.56}l${-width * 0.68} ${height * 0.45}Z`
        );
    };
    // Hand-cut Douglas fir silhouettes. Each crown has its own branch rhythm.
    const pine = (x, y, h, color) =>
        at(x, y, h / 300, () => {
            fill(color, 'M-4 0L-.6 -300H.6L4 0Z');
            for (let side of [1, -1]) {
                for (let t = 7; t < 270; t += rand(4, 12)) {
                    const b = rand(4, 8) + Math.pow(t / 270, 0.9) * rand(20, 49);
                    at(
                        0,
                        t - 300,
                        (side * b) / 40,
                        () => {
                            fill(
                                color,
                                'M0 -8 Q17 12 39 16 L35 19 46 24 31 22 36 26 20 21 25 26 12 22 15 24 0 20Z'
                            );
                            scatter(6, () => {
                                const dx = rand(3, 39);
                                at(dx, dx * 0.42 + 3, rand(0.3, 1), () =>
                                    fill(color, 'M0 0L8 18 4 14 6 24 -1 17 -1 20 -6 9Z')
                                );
                            });
                        },
                        Math.min(1, b / 37) * rand(0.55, 1.21)
                    );
                }
            }
        });
    // Draw intricate shapes once, then move the individual plates at different depths.
    function plate(x, y, w, h, scale, paint) {
        const target = c,
            layer = document.createElement('canvas'),
            resolution = Math.min(2.4, Math.max(0.65, scale * px));
        layer.width = Math.ceil(w * resolution);
        layer.height = Math.ceil(h * resolution);
        c = layer.getContext('2d');
        c.scale(resolution, resolution);
        c.translate(-x, -y);
        paint();
        c = target;
        return (left, top, s = 1, sy = s) =>
            c.drawImage(
                layer,
                left + s * x,
                top + sy * y,
                (s * layer.width) / resolution,
                (sy * layer.height) / resolution
            );
    }
    // Cache the same cutout in both palettes. Switching skies never rebuilds the scene.
    function litPlate(x, y, w, h, scale, paint) {
        const saved = seed;
        const sunlit = plate(x, y, w, h, scale, () => paint(dayPaint));
        seed = saved;
        const moonlit = plate(x, y, w, h, scale, () => paint(nightPaint));
        return (...position) => {
            const opacity = c.globalAlpha;
            if (lighting < 1) sunlit(...position);
            if (lighting > 0) {
                c.globalAlpha = opacity * lighting;
                moonlit(...position);
                c.globalAlpha = opacity;
            }
        };
    }
    function halo(x, y, r, color) {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, color.slice(0, 7) + '00');
        rect(g, x - r, y - r, 2 * r, 2 * r);
    }
    const city = litPlate(-280, -440, 1000, 445, 0.82, ({ glow, peach, fir, harbor }) => {
        // Seattle high-rises and the Space Needle, seen across Elliott Bay.
        const tower = (x, h, w, color, top = 0) => {
            rect(color, x, -h, w, h);
            if (top === 1) rect(color, x + 4, -h - 8, w - 10, 8);
            if (top === 2) {
                rect(color, x + 2, -h - 8, w - 4, 8);
                rect(color, x + 6, -h - 13, w - 12, 6);
                rect(color, x + 10, -h - 26, 2, 15);
            }
            if (top === 3) fill(color, `M${x} ${-h}l${w / 2} -24l${w / 2} 24Z`);
            c.globalAlpha = 0.25;
            rect(peach, x, -h, w * 0.23, h);
            for (let j = 0; j < Math.floor(w / 7); j++) {
                for (let k = -h + 6; k < -7; k += 7) {
                    const u = rand();
                    if (u < 0.43) continue;
                    c.globalAlpha = u > 0.78 ? 0.86 : rand(0.1, 0.45);
                    rect(glow, x + j * 7 + 2, k, 3, 2.1);
                }
            }
            c.globalAlpha = 1;
        };
        at(0, 0, 1, () => {
            for (let x = -272; x < 680; ) {
                const w = rand(11, 36);
                tower(
                    x,
                    rand(25, 79) + Math.max(0, 1 - Math.abs(x - 327) / 267) * rand(44, 121),
                    w,
                    '#573456',
                    Math.floor(rand(0, 3))
                );
                x += w + rand(1, 5);
            }
            [
                [-182, 65, 18, 1],
                [-116, 89, 22, 2],
                [-91, 70, 28, 0],
                [69, 107, 24, 1],
                [100, 97, 20, 0],
                [156, 132, 34, 1],
                [194, 154, 29, 0],
                [232, 180, 22, 2],
                [261, 139, 21, 1],
                [303, 210, 24, 1],
                [334, 174, 35, 0],
                [387, 107, 36, 2],
                [438, 128, 27, 1],
                [488, 149, 28, 3],
                [528, 92, 26, 1],
            ].forEach(([x, h, w, t]) => tower(x, h, w, harbor, t));
            tower(282, 205, 13, fir, 0);
            tower(295, 225, 20, fir, 0);
            tower(315, 236, 19, fir, 0);
            tower(361, 156, 33, fir, 1);
            tower(124, 113, 21, fir, 2);
            tower(415, 96, 16, fir, 3);
            tower(449, 127, 14, fir, 0);

            at(0, -382, 1, () => {
                fill(
                    fir,
                    'M-2 0L0 -47 2 0Z M-5 -4H5V6H-5Z M-20 7L-9 1H9L20 7V10H-20Z M-43 19L-22 10H22L43 19Z M-42 21H42L36 26H-36Z M-34 27H34L27 43H-27Z M-27 45H27L15 54H-15Z'
                );
                rect(fir, -4.5, 50, 9, 315);
                for (let i = -1; i <= 1; i += 2)
                    at(
                        0,
                        0,
                        i,
                        () => {
                            fill(fir, 'M16 51Q-10 170 47 365L38 360Q-7 165 12 50Z');
                            fill(fir, 'M24 49Q6 83 6 169L6 90 11 54Z');
                            fill(fir, 'M5 160L8 192 12 205 6 196Z M4 187L17 261 22 277 5 218Z');
                        },
                        1
                    );
                rect(fir, -14, 127, 28, 9);
                rect(fir, -12, 138, 24, 3);
                for (let i = -29; i < 32; i += 5) rect(peach, i, 31, 2.7, 5.6);
                circle('#ca4532', 0, -48, 2.3);
            });
            for (let x = -210; x < 646; ) {
                const w = rand(10, 31);
                tower(x, rand(18, 58), w, fir, Math.round(rand()));
                x += w + rand(0, 9);
            }
            // The Great Wheel
            at(117, -44, 0.85, () => {
                c.scale(1, 1 / sy);
                const rim = new Path2D();
                rim.arc(0, 0, 46, 0, Math.PI * 2);
                line(light, rim, 2);
                scatter(30, () => {
                    c.rotate(Math.PI / 15);
                    line(light, 'M0 0L0 -46', 0.7);
                    circle(glow, 0, -47, 2.2);
                });
                line(light, 'M-19 53L0 0L19 53', 3.4);
            });
            rect(fir, -216, -12, 858, 13);
            scatter(102, () => {
                rect(glow, rand(-221, 635), rand(-11, -2), rand(1, 7), rand(0.8, 2.3));
            });
        });
    });
    const rainier = plate(-560, -5, 1000, 328, 1, () => {
        const mountain = new Path2D(
            'M-555 280L-415 185 -392 183 -352 161 -331 158 -301 140 -286 138 -256 124 -244 125 -222 111 -200 106 -173 91 -164 91 -132 70 -120 68 -100 51 -81 45 -69 32 -46 19 -38 10 -20 4 0 3 8 -1 24 3 35 9 40 18 60 28 75 40 81 39 113 59 124 60 130 72 150 81 165 97 177 97 201 114 223 121 235 135 260 141 294 160 420 180 420 320 -555 320Z'
        );
        fill(gradient(0, 220, '#8d4563', '#dd6871'), mountain);
        c.clip(mountain);
        fill(
            '#ffb576',
            'M-500 -20H440V174L280 145 253 142 208 118 189 117 135 86 183 130 119 99 147 133 103 99 86 95 38 41 69 90 64 83 132 160 87 133 114 168 64 130 53 105 20 72 45 128 15 108 -4 72 -11 82 -20 72 -36 123 -34 91 -78 145 -50 89 -83 105 -136 156 -154 160 -193 187 -113 111 -95 84 -174 139 -190 143 -257 174 -232 151 -347 180 -316 160 -481 204Z'
        );
        fill(
            '#ba5166',
            'M-20 10L-46 49 -44 38 -101 85 -64 44 -107 71 -155 93 -108 60 -70 47 -39 21Z M-6 22L-24 76 -29 82 -26 60 -63 89Z M23 5L50 24 103 69 69 54 109 96 43 45Z M18 28L24 46 61 94 25 60Z M-10 70L-1 28 10 45 9 59 23 88 5 73 -2 54Z M-161 100L-201 126 -259 143 -194 113Z'
        );
        fill(
            '#fff9dd',
            'M-80 44L-34 1 32 -5 39 17 23 10 -5 15 -42 18Z M-50 31L-123 67 -174 97 -136 81 -96 68Z M-19 30L-47 81 -41 57Z M-116 99L-143 124 -236 154 -177 128Z'
        );
        scatter(110, () => {
            const x = rand(-200, 200),
                y = rand(15, 146);
            c.globalAlpha = rand(0.1, 0.6);
            at(
                x,
                y,
                (x < 0 ? -1 : 1) * rand(0.5, 1.8),
                () => fill(rand() > 0.5 ? light : '#8e4b59', 'M0 0L7 8 5 7 16 18 6 11Z'),
                rand(0.3, 1)
            );
        });
    });
    // Keep the wake separate so the double-ended ferry can reverse without mirroring its name.
    const wakeLength = 450;
    const wake = litPlate(-wakeLength, -4, wakeLength, 28, 3, drawWake);
    const ferry = litPlate(-160, -96, 320, 144, 3, (palette) => drawHull(ship, palette));
    function drawWake({ glow }) {
        scatter(72, () => {
            c.globalAlpha = rand(0.22, 0.88);
            wave(rand() > 0.36 ? light : glow, rand(-368, -75), rand(1, 17), rand(12, 113), rand(1, 3));
        });
        c.globalAlpha = 1;
    }
    function drawHull(index, { day, fir }) {
        scatter(172, () => {
            c.globalAlpha = rand(0.1, 0.72);
            wave(rand() > 0.25 ? fir : light, rand(-105, 105), rand(2, 36), rand(5, 56), rand(1, 4));
        });
        c.globalAlpha = 1;
        FerryArt.draw(c, fleet[index], day);
        wave(light, 83, 1, 121, 4);
        wave(light, -92, 1, 84, 3);
    }
    function drawFerry(index, palette) {
        drawWake(palette);
        drawHull(index, palette);
    }
    // Sister ships share a hull. The gallery gives each a different sky and viewpoint.
    const portraitSkies = {
        TAC: ['#82c9df', 0.17, 'rainier'],
        WEN: ['#f39d80', 0.81, 'city'],
        PUY: ['#b4aadb', 0.32, 'beacon'],
        CHI: ['#71bfb4', 0.13, 'rainier'],
        SUQ: ['#e1a3ae', 0.80, 'city'],
        TOK: ['#80bed4', 0.68, 'beacon'],
        SAM: ['#ababc9', 0.22, 'rainier'],
        SAL: ['#f4b281', 0.26, 'city'],
        KEN: ['#8acbd1', 0.76, 'beacon'],
        CHZ: ['#a7b2e0', 0.18, 'rainier'],
    };
    function ferryPortrait(index, wide) {
        const width = wide ? 600 : 300;
        const horizon = wide ? 135 : 130;
        const [tint, sun, view] = portraitSkies[fleet[index][3]];
        c.save();
        if (wide) c.scale(1.5, 1.5);
        rect(gradient(0, horizon, tint, '#ffe8bb'), 0, 0, width, horizon);
        const x = width * sun;
        const y = 49 + (index % 3) * 15;
        halo(x, y, 94, '#ffecb491');
        circle(light, x, y, 34);
        if (wide && view === 'rainier') rainier(width - x, 30, 0.36);
        coast(0, horizon, width / W, wide ? 0.32 : 0.23);
        if (wide && view === 'city') city(width - x - 54, horizon, 0.25);
        rect(gradient(horizon, 208, '#97d4c4', '#246277'), 0, horizon, width, 208 - horizon);
        if (wide && view === 'beacon') {
            const side = sun > 0.5 ? 1 : -1;
            at(side === 1 ? 45 : 555, 142, side * 0.37, () => beacon(0, 0), 0.37);
        }
        const scale = wide ? 0.66 + vesselScale(index) : 1.02;
        at(width / 2, wide ? 169 : 156, -scale, () => drawFerry(index, dayPaint), scale);
        c.restore();
    }
    // A portrait reuses the scene's drawing routines without rolling a new trip
    // or advancing the landscape's seeded stream of window lights and ripples.
    paintPortrait = (canvas, subject, index) => {
        const sceneContext = c;
        const sceneSeed = seed;
        c = canvas.getContext('2d');
        c.clearRect(0, 0, canvas.width, canvas.height);
        if (subject === 'ferry') {
            seed = 187 + index;
            ferryPortrait(index, canvas.width > 300);
        } else if (subject === 'bird') {
            const [x, y, scale] = [
                [87, 110, 1.23],
                [150, 118, 1.4],
                [211, 93, 1.38],
            ][index];
            drawFlock(index, x, y, scale, 0.7, 1, 1.9);
        } else if (subject === 'marine') {
            if (index === 0) {
                whale(211, 90, 0.42);
                whale(121, 158, 0.61);
            } else if (index === 1) {
                seal(220, 138, 0.72);
                seal(109, 171, 1.04);
            } else flukes(150, 154, 0.62);
        } else Shore.portrait(c, Shore.wildlife[index]);
        c = sceneContext;
        seed = sceneSeed;
    };
    // Reuse the vessel artwork at a more readable scale inside the crossing log.
    const logWaves = Array.from({ length: 48 }, () => [
        rand(0, 840),
        rand(229, 284),
        rand(9, 56),
        rand(0.5, 2.5),
    ]);
    paintLog = () => {
        logDirty = false;
        describeTrip();
        markSightings();
        const sceneContext = c,
            day = lighting < 0.5;
        c = $('#vesselArt').getContext('2d');
        rect(
            day ? gradient(0, 185, '#8bcbd8', '#ffe2b2') : gradient(0, 185, '#24204c', '#af5471', '#ffa873'),
            0,
            0,
            840,
            284
        );
        if (!day) {
            for (const [x, y, , size] of logWaves) circle(light, x, (y - 229) * 2.2, size * 0.65);
        }
        halo(237, 87, 115, '#fff1a488');
        circle(light, 237, 87, day ? 51 : 33);
        rainier(637, 23, 0.56);
        coast(0, 178, 840 / W, 0.52);
        rect(
            day ? gradient(178, 284, '#7bb8b5', '#175867') : gradient(178, 284, '#c0757a', '#27284b'),
            0,
            178,
            840,
            106
        );
        logWaves.forEach(([x, y, w, h], i) => wave(i % 3 ? light : fir, x, 284 - (284 - y) * 1.9, w, h));
        beacon(112, 202, 0.56);
        drawFlock(trip[1], 350, 47, 0.62, 0.5, 1);
        at(859, 202, -0.26, () => trees(0, 0), 0.26);
        const scale = 1.57 * vesselScale(ship);
        const sceneSeed = seed;
        seed = 187 + ship;
        at(482, 238, -scale, () => drawFerry(ship, day ? dayPaint : nightPaint), scale);
        seed = sceneSeed;
        c = sceneContext;
        draws.forEach((_, i) => paintPortrait($('#' + subjects[i] + 'Art'), subjects[i], trip[i]));
        if (hasCameo()) paintCameo(0);
    };
    const beacon = litPlate(-500, -340, 725, 370, 2.4, ({ day, glow, peach, fir, deep }) => {
        forest(
            '#39294a',
            [
                [-480, -16],
                [-334, -58],
                [-202, -71],
                [-126, -60],
                [-55, -42],
                [130, -3],
            ],
            0,
            29
        );
        for (let i = 0; i < 70; i++) {
            const x = rand(-398, -104);
            pine(x, -14, rand(72, 235) * (1 - Math.abs(x + 224) / 330), fir);
        }
        pine(-154, -10, 202, fir);
        pine(-179, -11, 242, fir);
        // Keeper's cottage
        rect('#b06765', -111, -94, 94, 34);
        fill('#ffcb87', 'M-111 -94L-88 -118 -65 -94V-54H-111Z');
        fill('#b24449', 'M-88 -118H-29L-9 -93H-66Z');
        line(deep, 'M-115 -91L-88 -119H-31L-7 -93H-65L-88 -119', 5);
        rect(fir, -55, -127, 8, 20);
        for (const x of [-101, -85, -56, -38]) {
            rect(fir, x, -89, 10, 19);
            rect(glow, x + 1, -87, 7, 10);
        }
        rect(fir, -90, -105, 4, 7);
        // Tapered brick walls, crimson band, lantern gallery
        fill('#ffdc9e', 'M-28 -58L-15 -218H15L28 -58Z');
        fill('#8d5367', 'M-28 -58L-15 -218H-2L-6 -58Z');
        fill('#c84a48', 'M-19 -172H19L22 -131H-22Z');
        fill('#742e47', 'M-19 -172H-3L-4 -131H-22Z');
        fill(
            fir,
            'M-22 -222H22L15 -210H-15Z M-19 -238V-247L0 -262 19 -247V-238Z M-15 -238H15V-222H-15Z M1 -258L0 -282 -1 -258Z M-10 -58V-90Q0 -100 10 -90V-58Z'
        );
        circle(fir, 0, -268, 3);
        rect(glow, -12, -238, 24, 14);
        for (let x = -20; x <= 20; x += 5) rect(fir, x, -229, 1, 7);
        rect(fir, -21, -230, 42, 1);
        rect(fir, 5, -199, 5, 11);
        rect(fir, 7, -125, 5, 11);
        rect(light, 8, -123, 3, 6);
        line(fir, 'M23 -64H44V-52M23 -59H44', 1.4);
        for (let x = 32; x <= 44; x += 12) rect(fir, x - 0.8, -65, 1.6, 12);
        const stones = ridge(
            deep,
            [
                [-479, 2],
                [-327, -31],
                [-174, -58],
                [-64, -71],
                [14, -62],
                [83, -51],
                [107, -22],
                [141, -18],
                [181, 1],
            ],
            2,
            1.8
        );
        for (let i = 0; i < stones.length; i += 4) {
            const [x, y] = stones[i];
            at(x, y, rand(0.1, 0.7), () => fill('#663c54', 'M0 0L15 6 7 11 -14 14 -5 11 -31 26Z'));
        }
        // The same basalt steps support the visitors and remain visible on an empty crossing.
        fill(deep, 'M17 -48L35 -51L82 -52L98 -49L110 -41L126 -34L134 -17L76 -9L21 -20Z');
        fill('#663c54', 'M15 -37L35 -51L64 -50L80 -52L99 -49L108 -41L91 -44L77 -39L83 -44L66 -43L56 -37L60 -42L43 -45L26 -38L34 -46Z M91 -35L108 -41L126 -33L108 -36L94 -28L100 -35Z M116 -26L128 -31L121 -24L98 -18Z');
        fill('#663c54', 'M22 -26L42 -38L62 -39L69 -41L88 -37L75 -34L61 -26L66 -33L51 -34L37 -28L43 -34Z');
        fill(day ? '#ab645b' : '#894e5d', 'M28 -46L39 -51L55 -49L75 -51L95 -49L104 -46L87 -45L68 -47L59 -45L42 -47Z M36 -35L46 -39L66 -38L72 -40L84 -37L69 -36L58 -37L49 -35Z');
        fill(day ? '#e99869' : '#c17059', 'M31 -47L39 -51L56 -49L42 -49Z M79 -50L95 -49L101 -47L92 -48Z M39 -36L46 -39L54 -38L46 -38Z');
        if (!day) {
            halo(40, -49, 21, '#ff9a5838');
            fill('#ffc17c', 'M34 -49L39 -51L46 -50L39 -50L30 -46Z M37 -47L48 -47L43 -46Z');
        }
        fill(day ? '#43644f' : '#293449', 'M32 -49L26 -53L31 -52L31 -57L34 -52L38 -54L36 -49Z M96 -49L93 -54L97 -52L99 -57L100 -52L106 -54L101 -49Z M30 -34L25 -38L30 -37L32 -41L33 -36L36 -37L34 -34Z');
        for (let x = -120; x < 180; x += 4)
            wave(rand() < 0.6 ? peach : deep, x, rand(2, 13), rand(3, 56), rand(1, 4));
        // Soften the receding tip of the island as the ferry passes it.
        const edge = c.createLinearGradient(-480, 0, -283, 0);
        edge.addColorStop(0, '#0000');
        edge.addColorStop(1, '#000');
        c.globalCompositeOperation = 'destination-in';
        rect(edge, -500, -340, 725, 370);
    });
    const trees = plate(-170, -930, 650, 960, 1.14, () => {
        for (let i = 0; i < 2; i++) {
            const color = i ? deep : '#193449';
            const base = i ? 20 : -66;
            ridge(
                color,
                [
                    [-95, -250],
                    [75, -143],
                    [223, -68],
                    [361, -16],
                    [418, 4],
                ],
                20
            );
            for (let x = -10; x < 392; x += 8) pine(x, base, (400 - x) * rand(0.24, 1.02), color);
            pine(135, base, 464 - i * 84, color);
            pine(224, base, 255 - i * 25, color);
            pine(285, base, 165 - i * 15, color);
            pine(52, base, 755 - i * 85, color);
        }
    });
    const coast = litPlate(-W, -250, 2 * W + 10, 255, 1, ({ day, glow }) => {
        ridge(
            day ? '#acb9a7' : '#ca6072',
            [
                [-W, -132],
                [-0.8 * W, -154],
                [-0.62 * W, -96],
                [-0.32 * W, -178],
                [0, -179],
                [W * 0.16, -126],
                [W * 0.23, -201],
                [W * 0.39, -116],
                [W * 0.48, -86],
                [W * 0.73, -108],
                [W, -192],
            ],
            2,
            3
        );
        ridge(
            day ? '#76a4a5' : '#8a466a',
            [
                [-W, -125],
                [-0.75 * W, -96],
                [-0.59 * W, -165],
                [-0.3 * W, -76],
                [0, -135],
                [W * 0.21, -96],
                [W * 0.28, -113],
                [W * 0.45, -56],
                [W * 0.61, -109],
                [W * 0.88, -103],
                [W, -170],
            ],
            2,
            2
        );
        forest(
            day ? '#447b82' : '#58345f',
            [
                [-W, -62],
                [-W * 0.7, -81],
                [-W * 0.54, -35],
                [-W * 0.25, -65],
                [0, -98],
                [W * 0.34, -53],
                [W * 0.45, -19],
                [W * 0.68, -55],
                [W, -105],
            ],
            2,
            11
        );
        forest(
            day ? '#21565e' : '#342650',
            [
                [-W, -41],
                [-W * 0.71, -12],
                [-W * 0.33, -33],
                [-W * 0.27, -12],
                [0, -76],
                [W * 0.27, -42],
                [W * 0.46, -4],
                [W * 0.68, -25],
                [W, -41],
            ],
            2,
            12
        );
        scatter(270, () => rect(glow, rand(-W, W), rand(-7, -1), rand(1, 4), rand(0.3, 1.6)));
    });
    const waves = plate(-140, 0, W + 280, 362, 1, () => {
        scatter(1950, () => {
            const t = rand() ** 1.6;
            c.globalAlpha = rand(0.1, 0.54);
            wave(
                rand() < 0.66 ? fir : peach,
                rand(-110, W + 110),
                t * 360,
                rand(7, 136) * (0.5 + t),
                rand(0.5, 5) * (0.7 + t)
            );
        });
    });
    const shine = plate(-330, 0, 660, 362, 1, () => {
        scatter(675, () => {
            const t = rand() ** 1.3;
            c.globalAlpha = rand(0.16, 0.96) * (1 - t);
            wave(
                rand() > 0.46 ? light : peach,
                rand(-1, 1) ** 3 * (130 + 174 * t),
                t * 360,
                rand(6, 95),
                rand(1, 6)
            );
        });
    });
    const cloud = plate(-30, -48, 462, 71, 1, () => {
        fill(
            '#f98c79',
            'M0 0L57 -5Q71 -10 94 -11Q107 -17 127 -16Q141 -29 167 -26Q190 -38 211 -31Q235 -32 249 -19Q272 -17 280 -11L339 -8L352 -5L400 -1L291 0L245 3L133 1L84 3Z'
        );
        fill(
            '#ffbe7a',
            'M52 9L155 6L226 10Z M228 6L346 4L316 8Z M-18 -1L18 -2L-1 1Z M28 0L193 -3 379 0 262 3Z'
        );
    });
    const whale = plate(-235, -200, 470, 253, 1.35, () => {
        scatter(110, () => {
            c.globalAlpha = rand(0.17, 0.67);
            wave(rand() > 0.5 ? deep : light, rand(-180, 165), rand(0, 39), rand(6, 75), rand(1, 5));
        });
        c.globalAlpha = 1;
        fill(
            '#090d22',
            'M-174 0Q-148 -46 -68 -69C-55 -75 -42 -140 -90 -175Q-30 -179 11 -76C75 -74 182 -42 177 0Z'
        );
        fill('#b4c5ca', 'M94 -33C121 -35 118 -18 94 -20Q69 -24 66 -39Z M100 0Q125 -12 170 -5L187 0Z');
        fill('#62648a', 'M-48 -63Q-29 -85 1 -62Q-26 -63 -16 -47Z');
        line('#beb6c8', 'M-141 -32Q-112 -57 -73 -67C-61 -70 -36 -132 -86 -174', 2.5);
        for (let i = 0; i < 130; i++) {
            c.globalAlpha = rand(0.22, 0.9);
            const x = rand(-190, 199);
            wave(light, x, rand(-4, 6), rand(6, 27), rand(1, 4));
            if (x > 136) circle(light, x, rand(-22, 0), rand(0.5, 2));
        }
    });
    const seal = plate(-144, -152, 302, 186, 1.6, () => {
        fill(
            '#1a2236',
            'M-134 1Q-113 -12 -63 -10Q-61 -31 -75 -74C-100 -150 4 -167 46 -108Q75 -88 54 -64Q41 -41 23 -37Q19 -19 43 1Z'
        );
        fill('#536479', 'M-76 -78Q-86 -146 -7 -134C36 -124 40 -110 43 -82Q30 -50 7 -44L-2 -2H-41Z');
        fill('#9da3a7', 'M-38 -82Q-9 -98 11 -91Q27 -106 51 -95Q70 -86 46 -65Q20 -48 -9 -59Z');
        fill('#111a2a', 'M5 -91Q12 -100 25 -95Q27 -86 16 -80Z');
        for (const x of [-33, 29]) {
            circle('#101329', x, x < 0 ? -101 : -107, x < 0 ? 8 : 6);
            circle(light, x + 2, x < 0 ? -105 : -109, 2);
        }
        for (let i = 0; i < 4; i++) {
            line('#fbecd4', 'M0 ' + (-77 + 4 * i) + 'q-27 -3 -63 ' + (-8 + 8 * i), 1.1);
            line('#fbecd4', 'M30 ' + (-78 + 4 * i) + 'q27 -8 52 ' + (-6 + 7 * i), 1.1);
        }
        for (let i = 0; i < 15; i++) circle('#354456', rand(-46, -7), rand(-50, -7), rand(1, 5));
        for (let i = 0; i < 70; i++)
            wave(i % 2 ? light : fir, rand(-115, 115), rand(0, 19), rand(3, 58), rand(1, 4));
    });
    const flukes = plate(-245, -202, 490, 260, 1.5, () => {
        for (const sign of [-1, 1])
            at(
                0,
                0,
                sign,
                () => {
                    fill(
                        '#0b1930',
                        'M-3 1L-3 -96Q4 -112 14 -113C49 -162 134 -195 214 -168Q182 -159 150 -117Q109 -75 54 -63L31 0Z'
                    );
                    fill('#668296', 'M4 -86Q44 -155 164 -167C92 -147 83 -98 4 -86Z');
                    fill('#e2e0cf', 'M34 -77Q121 -99 187 -153Q142 -101 87 -83L48 -70Z');
                    line('#ffc9a4', 'M5 -102Q84 -197 210 -168', 2.3);
                    for (let i = 0; i < 27; i++) {
                        const x = rand(39, 158),
                            y = -57 - x * 0.33;
                        line('#fcebd4bb', 'M' + x + ' ' + y + 'v' + rand(2, 27), 1.1);
                    }
                },
                1
            );
        for (let i = 0; i < 145; i++) {
            const x = rand(-174, 174);
            wave(i % 2 ? light : fir, x, rand(0, 27), rand(4, 81), rand(1, 5));
            if (Math.abs(x) < 96) circle(light, x, rand(-27, 2), rand(0.5, 2));
        }
    });
    function skyLife(progress, time, y, unit) {
        const t = time * 0.85;
        const u = (small ? 0.195 : 0.164) + 0.83 * progress + 0.045 * Math.sin(t * 0.19);
        const v = Math.max(
            b + unit * 59 - progress * H * 0.61,
            y - unit * (342 + 25 * Math.sin(t * 0.22) + progress * 154)
        );
        drawFlock(trip[1], W * u, v, 0.84 * unit, t, 1 - ease(progress * 1.22));
    }
    function drawFlock(flock, x, y, scale, t, opacity, birdScale = 1) {
        const ink = lighting < 0.5 ? '#164451' : '#1a1936';
        c.save();
        c.globalAlpha = opacity;
        at(x, y, scale, () => {
            if (flock === 1) {
                c.rotate(-0.08 + 0.12 * Math.sin(t * 0.41));
                const wing = 1 + 0.3 * Math.sin(t * 1.6);
                at(
                    0,
                    0,
                    0.9,
                    () => {
                        fill(
                            ink,
                            'M-11 -1L-79 -25L-95 -38L-74 -34L-81 -40L-62 -34L-58 -38L-24 -29L2 -13L51 -34L83 -35L76 -29L91 -31L79 -22L94 -22L62 -10L7 0L-3 10Z'
                        );
                    },
                    wing
                );
                fill(ink, 'M-23 4Q-11 -14 11 -8L23 -5L13 3L-12 10Z');
                fill('#fff8df', 'M13 -8L26 -10L32 -5L23 2L12 3Z M-19 1L-34 4L-32 12L-16 8Z');
                fill('#ffb84d', 'M26 -7L36 -5L33 -2L25 -2Z');
                circle(deep, 23, -6, 1.2);
            } else {
                const group =
                    flock === 2
                        ? [
                              [0, 0, 1],
                              [-40, -21, 0.82],
                              [-80, -42, 0.65],
                              [-42, 20, 0.88],
                              [-84, 40, 0.76],
                              [-126, 58, 0.71],
                          ]
                        : [
                              [0, 0, 1],
                              [63, -38, 0.64],
                              [91, 24, 0.49],
                              [-26, 42, 0.47],
                              [143, -18, 0.38],
                          ];
                for (const [x, z, s] of group)
                    at(x, z, s * birdScale, () => {
                        const beat = birdScale > 1 ? 0.95 : 0.46 + 0.68 * Math.sin(t * 3 + x + z);
                        at(
                            0,
                            0,
                            1,
                            () => fill(ink, 'M-22 -6Q-11 -9 0 0Q12 -10 21 -5Q11 -7 1 5L-1 5Q-10 -6 -22 -6'),
                            beat
                        );
                        if (flock === 2) fill(ink, 'M-10 0L4 -1L15 0L18 -2H22L24 1L5 3L0 5Z');
                    });
            }
        });
        c.restore();
    }
    const stars = Array.from({ length: 430 }, () => [rand(-W * 0.35, W), rand(0, 0.7), rand(0.45, 1.75)]);
    const ripples = Array.from({ length: 80 }, () => [rand(-1, 1), rand(), rand(2, 30)]);
    let H, b, unit, depth;
    resizeScene = () => {
        if (journey.hidden || small !== mobile.matches || canvas.clientWidth !== viewportWidth)
            return rebuild();
        // Keep the ferry and wildlife inside 100svh. Only water and foreground
        // extend into the extra space revealed when the browser toolbar retracts.
        fullHeight = canvas.clientHeight * units;
        H = (parseFloat(getComputedStyle(canvas).minHeight) || canvas.clientHeight) * units;
        if (canvas.height !== Math.round(fullHeight * px)) {
            canvas.height = Math.round(fullHeight * px);
            c.scale(px, px);
        }
        b = ($('.social').getBoundingClientRect().bottom + window.scrollY) * units;
        unit = Math.max(0.48, Math.min(small ? 1.18 : 1.38, (H - b) / 548));
        depth = small
            ? Math.max(H * 0.17, Math.min((H - b) * 0.55, H * 0.27, 545))
            : Math.min(H * 0.28, 290 * unit);
        requestPaint();
    };
    resizeScene();

    // Midnight and midday share a path. The two halves of the cycle mirror the arcs.
    const blend = (x, z, t) => {
        const channel = (i) =>
            Math.round(mix(parseInt(x.slice(i, i + 2), 16), parseInt(z.slice(i, i + 2), 16), t))
                .toString(16)
                .padStart(2, '0');
        return '#' + channel(1) + channel(3) + channel(5) + (x.length === 9 ? channel(7) : '');
    };
    return function paint(progress, time, shade, { phase, dusk }) {
        const a = ease(progress),
            d = ease(progress - 1),
            arrival = ease(progress - 2);
        const sea = mix(depth, small ? H * (0.11 + 0.09 * arrival) : H * 0.23, a),
            y = H - sea;
        const morning = phase > 1;
        const twilight = ease((dusk - 0.18) / 0.2),
            night = ease((dusk - 0.4) / 0.44);
        const nextLighting = ease((dusk - 0.19) / 0.25);
        if (guide.open && lighting < 0.5 !== nextLighting < 0.5) logDirty = true;
        lighting = nextLighting;
        const palette = (day, evening, midnight) => blend(blend(day, evening, twilight), midnight, night);
        const east = morning ? -1 : 1;
        const rightSide = d - arrival;
        const focus = mix(0.477, small ? 0.397 : 0.67, a) - rightSide * (small ? -0.26 : 0.38);
        const sizeScale = unit * (1 - 0.26 * a);
        const sunR = 88 * sizeScale,
            moonR = 72 * sizeScale;
        const altitude = (distance, r) => {
            // Ease away from the high point, then sink behind the wooded ridge.
            const low = mix(unit * 139, unit * 184, a);
            const peak = Math.max(
                low + 16 * unit,
                mix(y - b - r - 19 * unit, small ? H * 0.155 : H * 0.49, a)
            );
            if (distance <= 0.36) return mix(peak, low, (distance / 0.36) ** 2);
            return mix(low, -r * 1.4, clamp((distance - 0.36) / 0.145));
        };
        const sunX = W * (focus + (east * 0.09 * Math.min(0.55, dusk)) / 0.5);
        const moonX = W * (focus - (east * 0.096 * Math.min(0.55, 1 - dusk)) / 0.5);
        const sunY = y - altitude(dusk, sunR),
            moonY = y - altitude(1 - dusk, moonR);
        rect(
            gradient(
                0,
                y,
                palette('#8ecee3', morning ? '#243658' : '#151338', '#080e2d'),
                palette('#cbe6e4', morning ? '#6a6091' : '#392859', '#1c2050'),
                palette('#f2f2d9', morning ? '#b46289' : '#723960', '#463465'),
                palette('#fff3d5', morning ? '#ff9872' : '#e36c70', '#86577d'),
                palette('#ffe2b6', morning ? '#ffdb8a' : '#ffb869', '#e89883')
            ),
            0,
            0,
            W,
            H
        );
        const sunGlow = 1 - ease((dusk - 0.38) / 0.16),
            moonGlow = ease((dusk - 0.47) / 0.17);
        if (sunGlow > 0) {
            c.globalAlpha = sunGlow;
            halo(sunX, sunY, unit * 420, blend('#ffd262bb', '#ff933bc7', twilight));
        }
        const starlight = ease((dusk - 0.27) / 0.23);
        if (starlight > 0)
            for (const [x0, fraction, r] of stars) {
                const sy = fraction * H;
                const x = x0 + (0.18 + 0.12 * Math.sin(Math.PI * phase) + 0.035 * progress) * W;
                if (x < 0 || x > W || sy > y) continue;
                c.globalAlpha =
                    starlight * (0.67 + 0.26 * Math.sin(x0 + time * 1.25)) * clamp(1.9 - (sy / y) * 1.95);
                if (Math.abs(x - W * 0.5) < W * 0.23 && sy > b * 0.23 && sy < b) c.globalAlpha *= a;
                circle(light, x, sy, r);
                if (r > 1.69 && sy < y * 0.69)
                    at(x, sy, 0.8, () => fill(glow, 'M0 -8L1 -1 6 0 1 1 0 8 -1 1 -6 0 -1 -1Z'));
            }
        c.globalAlpha = 1;
        if (sunY - sunR < y) {
            circle(
                gradient(
                    sunY - sunR,
                    sunY + sunR,
                    blend('#ffac51', '#fffddc', twilight),
                    blend('#f25d35', '#ffb95b', twilight)
                ),
                sunX,
                sunY,
                sunR
            );
        }
        if (moonGlow > 0) {
            c.globalAlpha = moonGlow;
            halo(moonX, moonY, moonR * 4.3, '#ffccac91');
            halo(moonX, moonY, moonR * 1.62, '#fffde57e');
            circle(
                gradient(moonY - moonR, moonY + moonR, '#fffee6', blend('#ffc687', '#ffe4ae', night)),
                moonX,
                moonY,
                moonR
            );
            at(moonX, moonY, moonR, () => {
                for (const [x, v, r] of [
                    [-0.47, -0.19, 0.195],
                    [-0.32, -0.43, 0.11],
                    [-0.61, 0.14, 0.12],
                    [0.35, 0.49, 0.16],
                    [0.49, 0.26, 0.09],
                    [0.05, -0.35, 0.08],
                ])
                    circle('#be86551c', x, v, r);
            });
            c.globalAlpha = 1;
        }
        const pan = (a + d - arrival) * W * 0.22 + Math.sin(time * 0.16) * 18;
        c.globalAlpha = 0.82 - 0.5 * night;
        for (const [x, alt, k] of [
            [-0.21, 313, 1.15],
            [0.107, 265, 0.8],
            [0.285, 182, 0.51],
            [0.32, 197, 0.23],
            [0.49, 149, 0.71],
            [0.72, 265, 1.26],
            [0.68, 229, 0.52],
            [0.83, 379, 0.91],
            [-0.34, 172, 0.82],
            [-0.51, 246, 0.92],
        ]) {
            cloud(W * x + pan, y - unit * alt, k, unit * k);
        }
        c.globalAlpha = 1;
        // The last leg brings the Seattle waterfront back into view beside Sites.
        const peakX = mix(0.652 + 0.42 * a + 0.45 * d, small ? 0.36 : 0.65, arrival);
        rainier(W * peakX, y - 230 * unit, 0.8 * unit, 0.81 * unit);
        coast(W * (a * 0.47 + d * 0.53) * (1 - arrival), y, 1, unit);
        c.globalAlpha = night * (0.5 + 0.18 * a + 0.12 * d);
        rect(
            gradient(y - 230 * unit, y, '#24245600', '#1b245566', '#0d193b'),
            0,
            y - 230 * unit,
            W,
            231 * unit
        );
        c.globalAlpha = 1;
        const cityX = mix(0.769 + 0.59 * a, small ? 0.52 : 0.76, arrival);
        city(W * cityX, y, (small ? 0.57 : 0.66) * unit);
        // Back out to the right after Writing, then return from that same point for Sites.
        const size =
            (small ? 1.01 : 1) * unit * vesselScale(ship) * (1 + 0.28 * Math.sin(Math.PI * a) + 0.19 * a);
        const approach = small ? 0.57 - 0.31 * a : 0.63 + 0.145 * a - 0.145 * Math.sin(Math.PI * a);
        const drift = Math.sin(time * 0.12) * 34;
        const offscreen = W + wakeLength * size;
        const departureX = mix(W * approach - drift, offscreen, d);
        const boatX = mix(departureX, W * (small ? 0.51 : 0.75) - drift, arrival);
        const boatY = y + sea * ((small ? 0.349 : 0.44) + 0.18 * a) + Math.sin(1.64 * time) * 2;
        const waterHeight = fullHeight - y;
        rect(
            gradient(
                y,
                fullHeight,
                palette('#fce7b0', '#f69972', '#ca9395'),
                palette('#7dcbbd', '#c55c78', '#635481'),
                palette('#248693', '#744469', '#363b70'),
                palette('#12576a', '#362e56', '#1e244f'),
                palette('#0e354c', '#191936', '#101330')
            ),
            0,
            y,
            W,
            waterHeight
        );
        waves((a + d) * 35 + Math.sin(time * 0.45) * 7, y, 1, waterHeight / 360);
        const shineX = mix(sunX, moonX, ease((dusk - 0.45) / 0.1));
        const shineStrength = (1 - 0.69 * a + 0.52 * d) * (0.08 + 0.92 * sunGlow + 0.82 * moonGlow);
        c.globalAlpha = shineStrength;
        shine(shineX, y, 1, waterHeight / 360);
        for (const [x, t, w] of ripples) {
            c.globalAlpha = shineStrength * (0.5 + 0.5 * Math.sin(t * 270 + time * 2)) * (1 - t);
            rect(light, shineX + x * (80 + t * 130), y + t * waterHeight, w, 1 + t * 3);
        }
        c.globalAlpha = 1;
        const homeX = small ? 0.212 : 0.224;
        const lx = W * (homeX + 0.55 * a + 0.75 * d);
        // Keep the full ledge in view at Writing, even on nearly square screens.
        const writingZoom = small ? Math.min(H * 0.00086, 1.89) : H * 0.00228;
        const ledgeZoom = (W * (1 - homeX - 0.55)) / 108;
        const zoom = mix(unit, Math.min(writingZoom, ledgeZoom), a);
        const ly = y + sea * (0.17 + 0.07 * a);
        if (d < 1)
            at(lx, ly, zoom, () => {
                beacon(0, 0);
                const motionTime = reduce.matches ? 0 : time;
                Shore.habitat(c, visitor, motionTime, lighting, hasCameo());
                // Seated height matches the lighthouse door. Feet land on the second step.
                if (hasCameo()) Shore.cameo.draw(c, 68, -48, 0.22, motionTime, lighting);
                at(0, -234, 1, () => {
                    c.rotate(0.09 * Math.sin(time * 0.46));
                    const beam = c.createLinearGradient(0, 0, 440, 0);
                    beam.addColorStop(0, '#fffac79c');
                    beam.addColorStop(1, '#ffbe6400');
                    c.globalAlpha = ease((dusk - 0.26) / 0.14);
                    fill(beam, 'M0 0L454 -64V57Z');
                    halo(0, 0, 58, '#ffb040d4');
                    circle('#fffed3', 0, 0, 7);
                });
            });
        at(
            boatX,
            boatY,
            -size,
            () => {
                c.rotate(Math.sin(time * 1.5) * 0.012);
                c.save();
                if (progress > 1 && progress < 2) c.scale(-1, 1);
                const thrust = ease(Math.abs(progress - 1) * 5);
                c.globalAlpha = thrust;
                wake(0, 0);
                for (let i = 0; i < 20; i++) {
                    const t = (i / 20 + time * 0.35 + progress * 3) % 1;
                    c.globalAlpha = (1 - t) * 0.8 * thrust;
                    wave(light, -102 - 220 * t, 2 + 12 * t + Math.sin(i * 6.7) * 6, 9 + t * 36, 1.7);
                }
                c.restore();
                ferry(0, 0);
            },
            size
        );
        // On narrow screens the wake spans most of the water. Let it clear before the pod enters.
        const entering = small ? 0.84 * (1 - d * d) : 0.57 * (1 - d);
        const whalesX = W * ((small ? 0.446 : 0.282) - entering - 0.84 * arrival);
        if (d > 0) {
            const pod = trip[2];
            const animalX = whalesX + 0.032 * W * Math.sin(time * 0.21);
            const size = (small ? 0.69 : 0.86) * unit;
            const surface = y + sea * 0.58 + Math.sin(time * 1.75) * 4;
            if (pod === 0) {
                whale(animalX + W * 0.147, y + sea * 0.235 + Math.sin(time), 0.32 * unit);
                whale(animalX, surface, size);
            } else if (pod === 1) {
                seal(animalX + W * 0.13, y + sea * 0.32 + Math.sin(time) * 5, size * 0.63);
                seal(animalX - W * 0.05, surface, size);
            } else {
                at(animalX, surface, size, () => {
                    c.rotate(0.052 * Math.sin(time * 0.94));
                    flukes(0, 0, 1, 0.95 + 0.1 * Math.sin(time * 0.94));
                });
            }
        }
        const shoreWidth = small ? 0.79 : 1,
            offset = small ? 117 : 0;
        trees(-offset - W * 0.43 * a, fullHeight, shoreWidth, Math.min(H / 1060, 1.39));
        at(W + offset + W * 0.45 * a, fullHeight, -shoreWidth, () => trees(0, 0), Math.min(H / 1210, 1.34));
        if (d > 0)
            trees(-W * 0.42 * (1 - d) - W * 0.035 - offset, fullHeight, shoreWidth * 0.94, Math.min(H / 1200, 1.39));
        skyLife(progress, time, y, unit);
        const fade = H - sea * 0.64;
        rect(gradient(fade, H, '#10102700', '#090d21e8'), 0, fade, W, fullHeight - fade);
        if (shade > 0) {
            const veil = small ? c.createLinearGradient(0, 0, 0, H) : c.createLinearGradient(0, 0, W, 0);
            const dim = ease((dusk - 0.26) / 0.1);
            const left = blend('#fff7e0f9', '#10132af2', dim),
                mid = blend('#fff5dadf', '#161630db', dim),
                right = blend('#fff5da00', '#13142600', dim);
            (small
                ? [
                      [0, left],
                      [0.57, mid],
                      [0.9, right],
                  ]
                : [
                      [0, left],
                      [0.49, mid],
                      [0.625, right],
                  ]
            ).forEach(([t, color]) => veil.addColorStop(t, color));
            c.globalAlpha = shade * (1 - rightSide);
            rect(veil, 0, 0, W, H);
            c.globalAlpha = shade * rightSide;
            at(W, 0, -1, () => rect(veil, 0, 0, W, H), 1);
            c.globalAlpha = 1;
        }
    };
}
function frame(now) {
    raf = 0;
    const skyView = sky.tick(now);
    soundtrack.tint(skyView.dusk);
    if (journey.hidden || !draw) {
        if (skyView.moving) requestPaint();
        return;
    }
    // Batch commands in the same frame. Wildlife and lighting reuse all the scenery.
    if (paintedShip !== trip[0]) rebuild();
    if (hasCameo()) Shore.cameo.load(requestPaint);
    if (!reduce.matches) clock += Math.min(60, now - previous) * 0.001;
    previous = now;
    const offset = window.scrollY;
    // Each list can grow past a screen. Follow its real scroll distance.
    let progress = 0;
    for (let i = 1; i < sections.length; i++) {
        const start = sections[i - 1].offsetTop;
        const end = sections[i].offsetTop;
        progress += clamp((offset - start) / Math.max(1, end - start));
        if (offset < end) break;
    }
    active(stops[Math.round(progress)]);
    const shade = ease((progress - 0.3) * 2.72);
    document.body.classList.toggle('at-sea', progress > 0.37);
    draw(reduce.matches ? Math.round(progress) : progress, clock, shade, skyView);
    if (guide.open && logDirty) paintLog();
    if (guide.open && hasCameo()) paintCameo(reduce.matches ? 0 : clock);
    $('.bio').style.opacity = 1 - ease((progress - 0.03) * 3.55);
    $('.crossing').style.opacity = 1 - ease(progress * 4);
    $('.crossing').inert = progress > 0.22;
    if (!reduce.matches) requestPaint();
}
function requestPaint() {
    if (!raf) raf = requestAnimationFrame(frame);
}
function rebuild() {
    if (journey.hidden) {
        draw = null;
        return;
    }
    draw = buildScene();
    requestPaint();
}
// The public controls use the same scene state as the optional console and phone picker.
const subjects = ['ferry', 'bird', 'marine', 'shore', 'cameo'];
const aliases = { boat: 'ferry', animal: 'shore' };
const options = {
    ferry: fleet.map(([name]) => name.toLowerCase()),
    bird: ['gulls', 'eagle', 'geese'],
    marine: ['orcas', 'seals', 'humpback'],
    shore: Shore.wildlife.map((item) => item.id),
    cameo: [false, true],
    time: SeattleSky.modes,
    section: [...stops],
    music: PassageSound.tracks,
    waves: [false, true],
    volume: Array.from({ length: 101 }, (_, i) => i),
};
Object.values(options).forEach(Object.freeze);
Object.freeze(options);
const controls = $('#controls'),
    toggle = $('#controlsToggle');
const inputs = [...controls.querySelectorAll('[data-option]')];
const initial = new URLSearchParams(location.search);
let logDirty = false;
function sceneState() {
    const current = Object.fromEntries(subjects.map((key, i) => [key, options[key][trip[i]]]));
    return { ...current, time: sky.mode, section: lastStop || 'home', ...soundtrack.state() };
}
function normalize(key, value) {
    const next = typeof value === 'string' ? value.toLowerCase().trim() : value;
    if (key === 'ferry' && typeof next === 'string') return next.replace(/^m\/v\s*/, '');
    return next;
}
function selectSubjects(patch) {
    const next = subjects.map((key, i) =>
        Object.hasOwn(patch, key) ? options[key].indexOf(patch[key]) : trip[i]
    );
    if (next.some((value, i) => value !== trip[i])) chooseTrip(next);
}
function jump(section) {
    if (guide.open) guide.close();
    const hash = '#' + section;
    if (location.hash !== hash) history.replaceState(null, '', hash);
    if (journey.hidden) route();
    $('#' + section).scrollIntoView({ behavior: 'instant' });
    active(section);
    requestPaint();
}
function setScene(changes) {
    if (!changes || typeof changes !== 'object' || Array.isArray(changes))
        throw new TypeError('Expected a scene options object');
    const patch = {};
    // Validate the whole change before touching the current crossing or starting sound.
    for (const [name, value] of Object.entries(changes)) {
        const key = Object.hasOwn(aliases, name) ? aliases[name] : name;
        if (key === 'shore' && normalize(key, value) === 'friends') {
            patch.cameo = true;
            continue;
        }
        if (!Object.hasOwn(options, key))
            throw new TypeError('Unknown option ' + key + '. See passage.options()');
        const next = normalize(key, value);
        if (!options[key].includes(next))
            throw new RangeError('Invalid ' + key + '. See passage.options().' + key);
        patch[key] = next;
    }
    selectSubjects(patch);
    if (patch.time && patch.time !== sky.mode) {
        sky.select(patch.time, false);
        logDirty = true;
    }
    if ('music' in patch || 'waves' in patch || 'volume' in patch) soundtrack.set(patch);
    if (patch.section) jump(patch.section);
    syncControls();
    return sceneState();
}
function sceneLink() {
    const state = sceneState();
    const url = new URL(location.href);
    url.search = '';
    for (const key of [...subjects, 'time']) url.searchParams.set(key, state[key]);
    url.hash = state.section;
    return url.href;
}
function randomize(reset = false) {
    if (guide.open) guide.close();
    const url = new URL(location.href);
    for (const key of [...subjects, ...Object.keys(aliases)]) url.searchParams.delete(key);
    if (reset) url.searchParams.delete('time');
    if (url.hash === '#portrait') url.hash = 'home';
    if (url.href !== location.href) history.replaceState(null, '', url.href);
    planTrip();
    if (reset) {
        sky.select('live');
        return setScene({ music: 'off', waves: false, volume: 18, section: 'home' });
    }
    syncControls();
    return sceneState();
}
function syncControls() {
    if (controls.hidden) return;
    const current = sceneState();
    for (const input of inputs) {
        const key = input.dataset.option;
        const value = String(current[key]);
        if (input.value === value) continue;
        if (key === 'volume') input.value = value;
        else
            for (const item of input.options)
                if (item.value === value) {
                    item.selected = true;
                    break;
                }
    }
    $('#level').textContent = current.volume + '%';
    $('#sceneLink').hidden = true;
    $('#deckNotice').textContent = '';
}
function showControls(show, mini = false) {
    controls.hidden = !show;
    toggle.hidden = !mini;
    if (show) {
        if (guide.open) guide.close();
        if (!$('#settings').hidden) $('#tune').click();
        syncControls();
    }
}
function initControls() {
    const labels = {
        ferry: fleet.map(([name]) => name),
        bird: ['Gulls', 'Bald eagle', 'Canada geese'],
        marine: ['Orcas', 'Harbor seals', 'Humpback'],
        shore: Shore.wildlife.map((entry) => entry.name),
        cameo: ['Off', 'Shane, Breann & Diva'],
        time: ['Seattle time', ...options.time.slice(1).map((t) => t[0].toUpperCase() + t.slice(1))],
        section: ['Home · Ferry', 'Writing · Shore', 'Talks · Sea', 'Sites · Seattle'],
        music: ['Off', 'Low Tide', 'Pines'],
        waves: ['Off', 'On'],
    };
    for (const input of inputs) {
        const key = input.dataset.option;
        if (key === 'volume') {
            input.oninput = () => setScene({ volume: Number(input.value) });
            continue;
        }
        options[key].forEach((value, i) => {
            const item = document.createElement('option');
            item.textContent = labels[key][i];
            item.value = String(value);
            input.append(item);
        });
        input.onchange = () =>
            setScene({ [key]: typeof options[key][0] === 'boolean' ? input.value === 'true' : input.value });
    }
    toggle.onclick = () => showControls(true);
    $('#collapse').onclick = () => showControls(false, true);
    $('#deckReset').onclick = () => randomize(true);
    $('#deckCopy').onclick = async () => {
        const url = sceneLink();
        try {
            await navigator.clipboard.writeText(url);
            $('#deckNotice').textContent = 'Scene link copied.';
        } catch {
            const field = $('#sceneLink');
            field.value = url;
            field.hidden = false;
            field.select();
        }
    };
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !controls.hidden) showControls(false, true);
        if (e.ctrlKey && e.shiftKey && e.code === 'Period') {
            e.preventDefault();
            showControls(controls.hidden);
        }
    });
    document.addEventListener('click', (e) => {
        if (!controls.hidden && e.target.closest('header')) syncControls();
    });
    $('#volume').addEventListener('input', syncControls);
}
function loadScene() {
    const patch = {};
    // A fresh roll on every visit. A shared scene pins only its explicit choices.
    planTrip();
    for (const name of [...Object.keys(aliases), ...subjects, 'time']) {
        if (!initial.has(name)) continue;
        const key = aliases[name] || name;
        let value = normalize(key, initial.get(name));
        if (key === 'shore' && value === 'friends') patch.cameo = true;
        if (key === 'cameo' && ['true', 'false', '1', '0'].includes(value))
            value = value === 'true' || value === '1';
        if (options[key].includes(value)) patch[key] = value;
    }
    selectSubjects(patch);
    remember('trip', trip.join(','));
    if (patch.time) sky.select(patch.time, false, true);
}
const commands = {
    help: () => `passage.options() lists choices. passage.state() shows the current crossing.
passage.set({boat: 'tacoma', animal: 'heron', cameo: true, section: 'writing', time: 'sunset'}) visits the lighthouse.
passage.ferry('tacoma') changes one option. passage.ferry() reads it.
Use home for the ferry and birds, writing for the shore, talks for marine life, and sites for Seattle.
passage.open() / passage.close() toggle the picker. passage.link() returns a visual scene URL.
passage.randomize() shuffles the crossing. passage.reset() returns home with live time and sound off.`,
    options: () => options,
    state: sceneState,
    set: setScene,
    link: sceneLink,
    randomize: () => randomize(),
    reset: () => randomize(true),
    open: () => showControls(true),
    close: () => showControls(false),
};
for (const key of Object.keys(options)) {
    commands[key] = (value) => (value === undefined ? sceneState()[key] : setScene({ [key]: value }));
}
for (const [alias, key] of Object.entries(aliases)) commands[alias] = commands[key];
Object.defineProperty(window, 'passage', { value: Object.freeze(commands), configurable: true });
paper();
initControls();
loadScene();
route();
if (initial.get('controls') === '1') showControls(true);
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', (event) => {
    if (event.persisted) loadScene();
});
$('#home').addEventListener('focusin', (event) => {
    if (event.target.matches(':focus-visible')) window.scrollTo(0, 0);
});
// Resize after the viewport settles, keeping the existing artwork where possible.
let settling;
window.addEventListener('resize', () => {
    clearTimeout(settling);
    settling = setTimeout(() => resizeScene?.(), 100);
});
window.addEventListener('scroll', requestPaint, { passive: true });
document.fonts.ready.then(() => resizeScene?.());
