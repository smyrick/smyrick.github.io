import { element as $ } from './elements.ts';
import type { Draws } from './crossing-draw.ts';
import type { Trip } from './trip.ts';

type Slot = keyof Draws;
type Paint = (canvas: HTMLCanvasElement, subject: Slot, index: number) => void;

// Activating the template once keeps unopened galleries out of the scene's canvas work.
export function fillCatalog(catalog: Element, paint: Paint) {
    const template = catalog.querySelector('template');
    if (!template) return;
    template.replaceWith(template.content);
    for (const item of catalog.querySelectorAll('li')) {
        paint($('canvas', item), item.dataset.group as Slot, Number(item.dataset.index));
    }
}

export function markSightings(trip: Trip) {
    for (const item of document.querySelectorAll<HTMLLIElement>('.catalog li')) {
        const selected = trip[item.dataset.group as Slot] === Number(item.dataset.index);
        item.setAttribute('aria-current', String(selected));
        item.querySelector('span')!.hidden = !selected;
        const choice = item.querySelector('input');
        if (choice) choice.checked = selected;
    }
}
