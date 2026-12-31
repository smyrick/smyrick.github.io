import { context, element as $ } from './elements.ts';
import { fillCatalog, markSightings } from './crossing-catalog.ts';
import { syncCode } from './log-choices.ts';
import { Shore } from './shore.ts';
import type { Crossing } from './crossing.ts';
import { draws, slots } from './crossing-subjects.ts';

const guide = $<HTMLDialogElement>('#guide');
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumSignificantDigits: 2 });
const highlights = { rare: 'Rare find', exceptional: 'Exceptional find', cameo: 'Special cameo' };

function updateCameoEntry(link: string | null) {
    const entry = document.querySelector('#cameoEntry');
    if (!link) {
        entry?.remove();
    } else if (!entry) {
        const row = $<HTMLTemplateElement>('#specialSighting').content.cloneNode(true) as DocumentFragment;
        $('#cameoName', row).textContent = Shore.cameo.name;
        $('.manifest', guide).append(row);
    }
    if (link) $<HTMLAnchorElement>('#cameoEntry a').href = link;
    syncCode(!!link);
}
function describeTrip({ trip, odds }: Crossing) {
    const { full, title } = odds;
    for (const slot of slots) {
        const entry = draws[slot].entries[trip[slot]];
        $('#' + slot + 'Name').textContent = entry.name;
        if ('logLabel' in entry) $('#' + slot + 'Label').textContent = entry.logLabel;
    }
    $('#fullPercent').textContent = percent.format(full);
    $('#crossingOdds').textContent = '1 in ' + Math.round(1 / full).toLocaleString('en-US');
    $('#rarity').textContent = title;
    $('#rarityComparison').textContent = odds.description;
}
function paintCameo(time: number) {
    const portrait = $<HTMLCanvasElement>('#cameoArt');
    const entry = context(portrait);
    entry.clearRect(0, 0, portrait.width, portrait.height);
    const { width, height, seat, draw } = Shore.cameo;
    const scale = Math.min(portrait.width / width, portrait.height / height);
    draw(entry, [portrait.width / 2, (portrait.height - height * scale) / 2 + seat * scale, scale], { time });
}

interface Illustrations {
    paintPortrait: Parameters<typeof fillCatalog>[1];
    paintVessel: (bird: Crossing['bird']) => void;
}

function bindDialogs(open: () => void, prepareCatalog: (catalog: Element) => void) {
    const details = $<HTMLDetailsElement>('#oddsGuide');
    $('#log').onclick = () => {
        open();
        details.open = false;
        guide.showModal();
        $('.log-body', guide).scrollTop = 0;
    };
    $('#dismiss').onclick = () => guide.close();
    guide.addEventListener('close', () =>
        document.querySelector<HTMLDialogElement>('.collection[open]')?.close()
    );
    for (const dialog of document.querySelectorAll<HTMLDialogElement>('#guide, .collection')) {
        dialog.addEventListener('click', (event) => {
            if (event.target !== dialog) return;
            const { left, right, top, bottom } = dialog.getBoundingClientRect();
            const { clientX: x, clientY: y } = event;
            if (x < left || x > right || y < top || y > bottom) dialog.close();
        });
    }
    for (const button of guide.querySelectorAll<HTMLButtonElement>('.log-links button')) {
        const dialog = $<HTMLDialogElement>('#' + button.getAttribute('aria-controls'));
        const catalog = $('.catalog', dialog);
        button.onclick = () => {
            prepareCatalog(catalog);
            dialog.showModal();
            catalog.scrollTop = 0;
        };
    }
    details.ontoggle = () => {
        if (!details.open) return;
        prepareCatalog($('.catalog', details));
        details.scrollIntoView({ block: 'start' });
    };
}

export class CrossingLog {
    private current: () => Crossing;
    private artwork: () => Illustrations;
    private lighthouseLink: () => string;
    dirty = false;
    constructor(current: () => Crossing, artwork: () => Illustrations, lighthouseLink: () => string) {
        this.current = current;
        this.artwork = artwork;
        this.lighthouseLink = lighthouseLink;
        bindDialogs(
            () => this.paint(),
            (catalog) => this.prepareCatalog(catalog)
        );
    }
    get open() {
        return guide.open;
    }
    close() {
        if (guide.open) guide.close();
    }

    crossingChanged() {
        const { rarity, full } = this.current().odds;
        $('#ticketSummary').textContent =
            rarity === 'ordinary' ? percent.format(full) + ' chance' : highlights[rarity];
        this.dirty = true;
    }

    private prepareCatalog(catalog: Element) {
        fillCatalog(catalog, this.artwork().paintPortrait);
        markSightings(this.current().trip);
    }

    private paint() {
        const crossing = this.current();
        const { trip } = crossing;
        const { paintVessel, paintPortrait } = this.artwork();
        this.dirty = false;
        describeTrip(crossing);
        updateCameoEntry(crossing.cameo ? this.lighthouseLink() : null);
        markSightings(trip);
        paintVessel(crossing.bird);
        for (const slot of slots) paintPortrait($('#' + slot + 'Art'), slot, trip[slot]);
        if (crossing.cameo) paintCameo(0);
    }

    repaint(time: number) {
        if (!guide.open) return;
        if (this.dirty) this.paint();
        if (this.current().cameo) paintCameo(time);
    }
}
