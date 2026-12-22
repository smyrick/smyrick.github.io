import { collections } from './crossing-subjects.ts';
import { classes } from './fleet.ts';
import { slots, type Trip } from './trip.ts';

type Slot = (typeof slots)[number];
type Paint = (canvas: HTMLCanvasElement, subject: Slot, index: number) => void;

function startGroup(catalog: Element, title: string, clue?: string) {
    const section = document.createElement('section');
    section.setAttribute('aria-label', title);
    const heading = document.createElement('h3');
    heading.textContent = title;
    section.append(heading);
    if (clue) {
        const description = document.createElement('p');
        description.textContent = clue;
        section.append(description);
    }
    const list = document.createElement('ul');
    list.setAttribute('aria-label', title);
    section.append(list);
    catalog.append(section);
    return list;
}

function illustration(subject: Slot, index: number, paint: Paint) {
    const picture = document.createElement('canvas');
    picture.width = subject === 'ferry' ? 900 : 300;
    picture.height = subject === 'ferry' ? 312 : 200;
    picture.className = subject;
    picture.setAttribute('aria-hidden', 'true');
    paint(picture, subject, index);
    return picture;
}

// Reuse the scene's portraits. Each collection is painted only on its first visit.
export function fillCatalog(catalog: Element, paint: Paint) {
    const fleetOnly = Boolean(catalog.closest('#fleetGuide'));
    const compact = catalog.closest('#oddsGuide');
    for (const subject of slots) {
        const ship = subject === 'ferry';
        if (ship !== fleetOnly) continue;
        const { entries, draw } = collections[subject];
        let list: HTMLUListElement | undefined;
        entries.forEach((entry, index) => {
            const { name, place } = entry;
            if ('code' in entry && entries[index - 1]?.place !== place) {
                list = startGroup(catalog, place + ' class', classes[entry.place].clue);
            }
            if (!list) list = startGroup(catalog, document.getElementById(subject + 'Label')!.textContent);
            const item = document.createElement('li');
            item.dataset.group = subject;
            item.dataset.index = String(index);
            const label = document.createElement('small');
            const chance = draw.label(index);
            const location = 'code' in entry ? entry.code : place;
            label.textContent = compact ? chance : location + ' · ' + chance;
            const badge = document.createElement('span');
            badge.textContent = 'Yours';
            item.append(illustration(subject, index, paint), name, label, badge);
            list.append(item);
        });
    }
}

export function markSightings(trip: Trip) {
    for (const item of document.querySelectorAll<HTMLLIElement>('.catalog li')) {
        const selected = trip[item.dataset.group as Slot] === Number(item.dataset.index);
        item.setAttribute('aria-current', String(selected));
        item.querySelector('span')!.hidden = !selected;
    }
}
